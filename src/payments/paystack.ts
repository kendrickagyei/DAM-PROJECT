import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';

interface InitializeDonationResponse {
  authorizationUrl: string;
  reference: string;
}

interface VerifyDonationResponse {
  status: 'success' | 'pending' | 'failed';
  amountGhs: number;
}

const initializeDonation = httpsCallable<
  { amountGhs: number; email: string },
  InitializeDonationResponse
>(functions, 'initializeDonationPayment');

const verifyDonation = httpsCallable<
  { reference: string },
  VerifyDonationResponse
>(functions, 'verifyDonationPayment');

export async function initializeDonationPayment(
  amountGhs: number,
  email: string
): Promise<InitializeDonationResponse> {
  const result = await initializeDonation({ amountGhs, email });
  return result.data;
}

export async function verifyDonationPayment(
  reference: string
): Promise<VerifyDonationResponse> {
  const result = await verifyDonation({ reference });
  return result.data;
}
