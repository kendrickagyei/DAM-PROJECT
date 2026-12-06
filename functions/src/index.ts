import { randomBytes } from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { defineSecret, defineString } from 'firebase-functions/params';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { parseDonationInput, parseDonationReference } from './validation';

initializeApp();

const firestore = getFirestore();
const paystackSecretKey = defineSecret('PAYSTACK_SECRET_KEY');
const appBaseUrl = defineString('APP_BASE_URL');
const donationTransactions = firestore.collection('donationTransactions');
const FUNCTION_REGION = 'us-central1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getCallbackUrl(): string {
  let baseUrl: URL;
  try {
    baseUrl = new URL(appBaseUrl.value());
  } catch {
    throw new HttpsError(
      'failed-precondition',
      'The payment return URL is not configured. Please contact DAM.'
    );
  }

  const isLocalDevelopment =
    baseUrl.protocol === 'http:' &&
    (baseUrl.hostname === 'localhost' || baseUrl.hostname === '127.0.0.1');
  if (
    (baseUrl.protocol !== 'https:' && !isLocalDevelopment) ||
    baseUrl.username ||
    baseUrl.password
  ) {
    throw new HttpsError(
      'failed-precondition',
      'The payment return URL must use HTTPS. Please contact DAM.'
    );
  }

  return new URL('/', baseUrl).toString();
}

async function requestPaystack(
  path: string,
  method: 'GET' | 'POST',
  body?: Record<string, unknown>
): Promise<Record<string, unknown>> {
  let response: Response;
  try {
    response = await fetch(`https://api.paystack.co${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${paystackSecretKey.value()}`,
        'Content-Type': 'application/json',
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    logger.error('Paystack request failed before a response was received.', {
      error: error instanceof Error ? error.message : String(error),
    });
    throw new HttpsError(
      'unavailable',
      'Paystack is temporarily unavailable. Please try again.'
    );
  }

  let responseBody: unknown;
  try {
    responseBody = await response.json();
  } catch (error) {
    logger.error('Paystack returned a response that was not valid JSON.', {
      httpStatus: response.status,
      error: error instanceof Error ? error.message : String(error),
    });
    throw new HttpsError(
      'unavailable',
      'Paystack returned an unexpected response. Please try again.'
    );
  }

  const envelope = isRecord(responseBody) ? responseBody : null;
  const data = envelope && isRecord(envelope.data) ? envelope.data : null;
  if (!response.ok || envelope?.status !== true || !data) {
    logger.error('Paystack returned an unsuccessful response.', {
      httpStatus: response.status,
      message: envelope && typeof envelope.message === 'string' ? envelope.message : undefined,
    });
    throw new HttpsError(
      'unavailable',
      'Paystack could not process the request. Please try again.'
    );
  }

  return data;
}

function readAuthorizationUrl(value: unknown): string {
  if (typeof value !== 'string') {
    throw new HttpsError(
      'unavailable',
      'Paystack did not provide a checkout link. Please try again.'
    );
  }

  let authorizationUrl: URL;
  try {
    authorizationUrl = new URL(value);
  } catch {
    throw new HttpsError(
      'unavailable',
      'Paystack returned an invalid checkout link. Please try again.'
    );
  }

  if (
    authorizationUrl.protocol !== 'https:' ||
    authorizationUrl.hostname !== 'checkout.paystack.com'
  ) {
    throw new HttpsError(
      'unavailable',
      'Paystack returned an invalid checkout link. Please try again.'
    );
  }

  return authorizationUrl.toString();
}

export const initializeDonationPayment = onCall(
  { region: FUNCTION_REGION, secrets: [paystackSecretKey] },
  async (request) => {
    const input = parseDonationInput(request.data);
    if (!input) {
      throw new HttpsError(
        'invalid-argument',
        'Choose a listed donation amount and enter a valid email address.'
      );
    }

    const reference = `dam_${randomBytes(16).toString('hex')}`;
    const amountMinor = input.amountGhs * 100;
    const transactionRef = donationTransactions.doc(reference);
    await transactionRef.create({
      amountGhs: input.amountGhs,
      amountMinor,
      currency: 'GHS',
      status: 'initializing',
      createdAt: FieldValue.serverTimestamp(),
    });

    try {
      const data = await requestPaystack('/transaction/initialize', 'POST', {
        email: input.email,
        amount: amountMinor,
        currency: 'GHS',
        reference,
        callback_url: getCallbackUrl(),
        metadata: { purpose: 'DAM donation' },
      });

      if (data.reference !== reference) {
        throw new HttpsError(
          'failed-precondition',
          'Paystack returned a mismatched payment reference.'
        );
      }

      const authorizationUrl = readAuthorizationUrl(data.authorization_url);
      await transactionRef.update({ status: 'pending' });
      return { authorizationUrl, reference };
    } catch (error) {
      try {
        await transactionRef.update({
          status: 'initialization_failed',
          updatedAt: FieldValue.serverTimestamp(),
        });
      } catch (updateError) {
        logger.error('Could not record a failed donation initialization.', {
          reference,
          error: updateError instanceof Error ? updateError.message : String(updateError),
        });
      }

      if (error instanceof HttpsError) throw error;
      logger.error('Donation payment initialization failed.', {
        reference,
        error: error instanceof Error ? error.message : String(error),
      });
      throw new HttpsError(
        'unavailable',
        'We could not start the payment. Please try again.'
      );
    }
  }
);

export const verifyDonationPayment = onCall(
  { region: FUNCTION_REGION, secrets: [paystackSecretKey] },
  async (request) => {
    const requestData = isRecord(request.data) ? request.data : null;
    const reference = parseDonationReference(requestData?.reference);
    if (!reference) {
      throw new HttpsError('invalid-argument', 'The payment reference is invalid.');
    }

    const transactionRef = donationTransactions.doc(reference);
    const transactionSnapshot = await transactionRef.get();
    if (!transactionSnapshot.exists) {
      throw new HttpsError('not-found', 'This donation payment could not be found.');
    }

    const transaction = transactionSnapshot.data();
    const amountGhs = transaction?.amountGhs;
    const amountMinor = transaction?.amountMinor;
    if (
      typeof amountGhs !== 'number' ||
      typeof amountMinor !== 'number' ||
      transaction?.currency !== 'GHS'
    ) {
      logger.error('Donation payment record has invalid stored values.', { reference });
      throw new HttpsError(
        'internal',
        'This payment could not be verified. Please contact DAM.'
      );
    }

    if (transaction.status === 'success') {
      return { status: 'success', amountGhs } as const;
    }
    if (transaction.status === 'initialization_failed') {
      throw new HttpsError(
        'failed-precondition',
        'This payment was not initialized successfully.'
      );
    }

    const data = await requestPaystack(
      `/transaction/verify/${encodeURIComponent(reference)}`,
      'GET'
    );
    if (
      data.reference !== reference ||
      data.currency !== 'GHS' ||
      data.amount !== amountMinor
    ) {
      logger.error('Paystack verification values did not match the stored donation.', {
        reference,
      });
      throw new HttpsError(
        'failed-precondition',
        'Payment details could not be verified. Please contact DAM.'
      );
    }

    if (data.status === 'success') {
      await transactionRef.update({
        status: 'success',
        paidAt: FieldValue.serverTimestamp(),
      });
      return { status: 'success', amountGhs } as const;
    }

    if (data.status === 'failed' || data.status === 'abandoned') {
      await transactionRef.update({
        status: 'failed',
        updatedAt: FieldValue.serverTimestamp(),
      });
      return { status: 'failed', amountGhs } as const;
    }

    return { status: 'pending', amountGhs } as const;
  }
);
