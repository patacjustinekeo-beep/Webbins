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

## How to change package prices
**Easiest (no code):** log in as owner > Website Content > packages > (press "Import defaults to edit them" once) > Edit the package > change **price** > Save changes. The homepage and Pricing page update right away. Leave price empty for "Custom Quote".
**In code:** open `src/data.js`, find the package and change `price:`, for example `price:999`. Note: if you already saved packages in Website Content, the saved values win over the code.

## Grand opening sale
Owner dashboard > Website Content > **homepage & settings** > Grand opening sale: switch it on/off, set the discount percent, the message and an optional end date (shows a countdown).
Defaults live in `src/data.js` (`SALE`). Sale prices are calculated automatically from each package price.

## Maintenance (monthly care)
- Plans: owner dashboard > Website Content > **maintenance plans** (edit price and what is included). They appear on the Pricing page under "Monthly care".
- Customers apply from the Pricing page or their dashboard > Maintenance. Owner manages everyone in dashboard > **Maintenance** (approve, edit dates, +1 month, remove). Days left count down automatically.
- Re-paste `firestore.rules` after this update (new `subscriptions` and `plans` rules).
