# Disability Advocacy Movement (DAM)

Accessible news and community resources for the Disability Advocacy Movement in Ghana. The site is built with React, TypeScript, Vite, and Firebase.

## Run locally

**Requirements:** [Bun](https://bun.sh/) or Node.js with npm.

```sh
bun install
bun run dev
```

The development server prints the local URL when it starts. To use npm instead, run `npm install` followed by `npm run dev`.

## Checks

```sh
bun run lint
bun run build
```

The `lint` script runs the TypeScript compiler without emitting files.

## Firebase setup

The app is configured for the Firebase project in `.firebaserc` and `firebase-applet-config.json`. The Firebase JavaScript SDK is already included in the dependencies and is used for email/password Authentication, Firestore, and supported-browser Analytics. Firebase CLI configuration connects Hosting to the Vite `dist` output and deploys `firestore.rules`.

Install the Firebase CLI if it is not already available, then authenticate:

```sh
npm install -g firebase-tools
firebase login
```

Build and deploy Hosting and Firestore rules when you are ready:

```sh
npm run build
 npm run build
firebase deploy --only hosting,firestore:rules,storage
```

## Admin news publishing

1. In the Firebase project configured in `firebase-applet-config.json`, enable **Email/Password** under Authentication sign-in providers and create the authorized staff accounts. The dashboard does not provide public account registration.
2. Ensure Firestore rules from `firestore.rules` are deployed. Publishing requires those rules to be active.
3. Enable Firebase Cloud Storage for the project and deploy `storage.rules` with `firebase deploy --only storage`. Cover uploads require the default Storage bucket; externally hosted image URLs do not. Storage rules use Firestore admin records, so Firebase may prompt you to enable access between Storage and Firestore when deploying them.
4. Open **Admin login & publishing** in the site footer, or choose **Admin login & publish news** on the Stories and News page.
5. Sign in with a primary admin account configured in `src/context/DamContext.tsx` for immediate dashboard access; primary admins do not need email verification. Other staff accounts must have a verified email and be authorized by a primary admin, who can grant editor access to additional Firebase Auth UIDs from the dashboard.
6. In **Update News & Stories**, choose a format and language, enter the headline, image alt text, and article body, then provide an image URL or upload a JPEG, PNG, or WebP cover image (up to 5 MB) before selecting **Publish post**.

Published stories are saved in Firestore and appear on the home page and in the Stories and News section. Story format filters include stories, audio, video, and Easy Read reports. Sign in to the dashboard to edit or remove published news. Firestore is the source of truth: if there are no published documents, the site shows no stories or events until the admin publishes content or uses **Sync starter news & events** to copy the starter items into Firestore.

## Donations and Paystack

The **Support our work** section on the About page uses Firebase callable functions to initialize Paystack checkout and verify the payment after the donor returns to the site. The backend accepts only GHS 50, GHS 150, and GHS 500 donations, requires an email for the Paystack receipt, and keeps transaction records private in Firestore. The frontend never receives the Paystack secret key.

Before deploying the payment functions:

1. Make sure the Firebase project is on the Blaze plan, which is required for Cloud Functions.
2. Set the Paystack secret without pasting it into source files or chat:

   ```sh
   firebase functions:secrets:set PAYSTACK_SECRET_KEY
   ```

   Enter a Paystack **secret** key at the hidden prompt. Start with a test secret key; the Paystack public key is not used by this server-redirect flow.
3. Deploy the functions:

   ```sh
   firebase deploy --only functions
   ```

   During deployment, set `APP_BASE_URL` to the HTTPS origin of the Hostinger-hosted site. Use `http://localhost:3000` only for local development.
4. Configure Paystack to use test mode and complete a test donation before accepting live payments.

The Firebase Functions backend handles checkout initialization and checks the transaction reference, status, amount, and currency directly with Paystack before displaying confirmation. Do not deploy the Paystack secret to Vite or commit it to Git.

## Push to GitHub

The `origin` remote is configured as `https://github.com/kendrickagyei/DAM-PROJECT.git`. Review the files to be published and confirm no private credentials or local environment files are included:

```sh
git status --short
git diff --check
git add .
git commit -m "Add DAM admin news publishing"
git push -u origin main
```

The `.gitignore` excludes local `.env` files. Do not commit credentials or secrets. If GitHub rejects the push because the remote already has commits, fetch and integrate those changes before pushing.
