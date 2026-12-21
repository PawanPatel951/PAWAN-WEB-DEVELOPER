# Portfolio V7 — Google admin settings

No terminal key generation, no hash copying, no local OTP testing. You manage both email accounts and their own secret keys directly from the existing Google Sheet.

**Existing V6 users:** follow V7-UPGRADE.md instead. Do not redo your email/key setup.

## One-time Google setup

1. Back up the current Google Sheet. Open it using its owner Google account. Choose Extensions → Apps Script.
2. Replace the old Code.gs, Seed.gs and Auth.gs and Admin.html with the V7 files. Add Settings.gs, Uploads.gs (Script files) and AdminSettings.html (HTML file) from the apps-script folder. If the old project has separate legacy admin code, remove it to avoid duplicate functions. Save all files.
3. Refresh the Google Sheet. Choose **Portfolio CMS → Initial setup** and approve the requested permissions (including sending emails and Google Drive upload). Setup preserves existing rows and creates missing tabs.
4. In the Sheet, choose **Portfolio CMS → Admin settings**. The two confirmed emails are prefilled:
   - pawanpatelrj19@gmail.com
   - pawanpatelcollege@gmail.com
   Choose your own secret key for each account (12 or more characters), confirm each and select Save admin settings. The keys are salted and hashed in the dialog before saving; Google Script Properties contain the verifiers, not plain text keys. Keep the Google Sheet private; trusted Sheet owners/editors have access to the Apps Script project. Changing credentials is restricted to the bound Sheet owner.
5. In Apps Script, choose Deploy → Manage deployments → edit your web app → New version. Execute as Me (the Sheet owner); allow access to Anyone for the public portfolio content. The private admin POST still requires the server-only connection key and authentication. Retire obsolete admin deployments. Copy the URL ending /exec.

## Connect the website (only once; no terminal credentials)

Return to **Portfolio CMS → Admin settings → Connect website (one-time)**. Paste the deployed /exec URL if not present. Use Copy settings.

On Netlify, add or update these environment variables in the site UI and redeploy:

- VITE_CMS_ENABLED=true
- GAS_PUBLIC_URL=your /exec deployment URL
- ADMIN_BRIDGE_KEY=the private connection key generated in Google settings

These are copied directly from the dialog; no hashes, salts, emails or raw secret keys belong on Netlify. GAS_PUBLIC_URL and ADMIN_BRIDGE_KEY must be available to server functions. The connection key must not be a VITE_ variable. If you previously configured the same Google deployment and bridge, keep those values; there is no need to reset them. Remove obsolete ADMIN_GAS_URL if it points to an old deployment. Older local auth variables are no longer used.

For localhost, paste the same three connection settings into .env.local in VS Code (not a terminal command), then run npm install and npm run dev normally. Make sure an old ADMIN_GAS_URL is not pointing elsewhere. Localhost uses the real Google Sheet and actual email; local console OTP has been removed.

## Daily use

Open /admin on your deployed portfolio. Choose:
- Email OTP: enter either listed email, Send verification code, and enter the six-digit code from that inbox.
- Secret Key: enter either email and the key set for that email. No OTP is required.

Both accounts can access the same dashboard, with independent sessions. Changes saved in the dashboard are written to Google Sheets. Public website updates can be delayed by caching.

To change a key or an email later: open Google Sheet → Portfolio CMS → Admin settings. Enter the new value and confirm the key. Leave both key fields blank to keep an existing account's saved key. Save. Existing sessions and unused OTPs are revoked when settings change. No rebuild or Netlify update is needed after changing admin emails or secret keys.

Do not use a predictable name/password as your key; use a long private unique passphrase. Secret-key login is password-only (an alternative to OTP, not two-factor authentication).

## Verification

Automated tests use mocked Google services, including both allowed emails with independent OTPs, independent sessions, authorization, rate limits and owner-only credential changes. The actual owner account, Google web app deployment and real email delivery require your Google/Netlify account; we have not accessed or changed your live services.
