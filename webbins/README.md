# Webbins
1. `npm install`  2. `npm run dev` (Codespaces: open the forwarded port 5173)
3. Firebase console (project webbins-3a31c):
   - Authentication > Sign-in method: enable **Email/Password**, **Email link (passwordless)** and **Google**.
   - Authentication > Settings > Authorized domains: add your Codespaces domain.
   - Firestore: create the database and paste `firestore.rules`, then Publish.
   - **Firebase Storage is NOT needed.** Photos in chat, requests and profiles are saved inside Firestore (compressed). Only photos can be sent, not files.

## Owner login
Owner (patacjustinekeo@gmail.com): type email + password. A confirmation link is emailed; click it in the same browser and the dashboard opens. First time: type the email and a new password, then press "Owner first time? Set your owner password".
Everyone, owner included, can also use **Continue with Google**.

## Extras
- Email notifications: install the Firebase extension "Trigger Email from Firestore" (collection `mail`). Without it, notifications are in-app only.
- Daily backup: see `functions/index.js` (Blaze plan).
- Re-paste `firestore.rules` after every update.
