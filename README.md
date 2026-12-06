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

## Admin news publishing

1. In the Firebase project configured in `firebase-applet-config.json`, enable **Google** under Authentication sign-in providers.
2. Deploy the Firestore security rules from `firestore.rules` using the Firebase Console or Firebase CLI. Publishing requires those rules to be active.
3. Open **Admin login & publishing** in the site footer, or choose **Admin login & publish news** on the Stories and News page.
4. Sign in with an authorized, verified Google account. The primary admin is configured in `src/context/DamContext.tsx` and `firestore.rules`; that admin can grant editor access to additional Firebase Auth UIDs from the dashboard.
5. In **Update News & Stories**, choose a format and language, enter the headline, image alt text, and article body, then select **Publish post**.

Published stories are saved in Firestore and appear on the home page and in the Stories and News section. Story format filters include stories, audio, video, and Easy Read reports. Sign in to the dashboard to edit or remove published news.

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
