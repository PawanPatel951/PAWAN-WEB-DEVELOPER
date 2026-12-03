# Pawan Portfolio — Google Sheets CMS connection

This is the original uploaded portfolio with a data connection added. Existing CSS, image files, className strings, section order, animations and Navbar/Footer are preserved. The original data remains as fallback if the API is unavailable. No extra npm dependencies are needed. The admin is a private dashboard inside Google Sheets, not a public /admin login. No anonymous write endpoint is provided.

## 1. Open the project
Extract the ZIP; open the Pawan-WEB-DEVELOPER directory in VS Code. Use Node 22.12+ (the uploaded project uses Vite 8). Run `npm install`, then `npm run dev`. The website can display the original content even before the API is configured. Do not copy old Windows node_modules into the new folder.

## 2. Create the spreadsheet
Go to https://sheets.google.com/create, create a fresh spreadsheet named Pawan Portfolio CMS. Keep Share → General access set to Restricted. Use your own Google account. Do not make the sheet public. Go to Extensions → Apps Script. Replace the default Code.gs with the contents of apps-script/Code.gs. Add a Script named Seed (paste Seed.gs), and an HTML file named Admin (paste Admin.html). Save all files.

Select `setup` from the Apps Script function dropdown and click Run. Review authorization and grant the needed spreadsheet permission. Run only as the intended administrator; the account is registered by setup. This creates nine tabs and seeds the exact data from the current site. It does not reseed existing tabs. Return to Sheets and refresh the browser. Choose Portfolio CMS → Open dashboard. You can edit existing records, add or delete list records, set visibility and sort order, and export JSON. Keep the sheet restricted; no passwords are stored in the frontend. The setup saves the spreadsheet ID automatically in Script Properties, so no manual spreadsheet ID is necessary.

## 3. Deploy the public read API
Apps Script → Deploy → New deployment → Web app. Description: Portfolio public read API. Execute as: Me. Who has access: Anyone (not Anyone with Google account, if anonymous visitors must load the site). Deploy and authorize if requested. Copy the URL ending in /exec. Open it in an incognito window. It should return JSON with success:true and nine data arrays. It never returns the admin dashboard and accepts no public write action. The public API intentionally exposes only published website content; do not store secrets or private messages in these records. If your Workspace policy prevents anonymous deployment, use a permitted personal account or another approved architecture.

## 4. Connect local frontend
Create .env.local at the project root (beside package.json). Copy .env.example and set:

```
GAS_PUBLIC_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

Do not use the Sheet URL or /dev. Leave VITE_SHEETS_URL unset. Restart `npm run dev`. Vite's local API forwards GET /api/portfolio to Apps Script; open http://localhost:5173/api/portfolio (or the actual port printed by Vite). If success:true is returned, open the website. Save a test project title from the dashboard, then refresh the site. Data also reloads every 60 seconds; if a network request fails, the page keeps the last loaded data or original defaults. No code edits, build or git push are required for future content changes.

## 5. Deploy frontend to Netlify
Before pushing, run `npm run build`. If successful, `git status`, `git add .`, `git commit -m "Connect portfolio to Google Sheets CMS"`, `git push origin main`. .env.local is ignored. In Netlify set GAS_PUBLIC_URL to the same /exec URL in Environment variables, available to Functions runtime (all scopes is fine). Deploy settings: base directory blank, build command npm run build, publish directory dist, functions directory netlify/functions. netlify.toml is included. Deploy/redeploy. Test https://YOUR-SITE.netlify.app/.netlify/functions/portfolio then the portfolio itself. Do not set VITE_SHEETS_URL to a private admin or spreadsheet link. The admin is opened from the private Sheet via the Portfolio CMS menu. When Apps Script code is changed, use Deploy → Manage deployments → Edit → New version → Deploy. Ordinary content edits do not require Apps Script redeployment.

## 6. Data and daily use
Tabs: hero, about, expertise, projects, services, skills, certificates, education, contact. Each has ID, Enabled, Sort order, Content JSON, Revision, Updated at. IDs stay fixed when editing; new records get a UUID-based ID; lower sort order comes first. Edit using dashboard forms instead of manually typing JSON into the sheet. Skills are nested under each category with per-skill IDs. Projects initially show three; More Projects behavior stays the same. Existing image references (asset:filename) resolve to existing bundled assets; for new images use a public direct HTTPS image URL. Uploading new image binaries is not part of this version. Navbar, footer, static section labels and PDF resume content are not managed by the dashboard; existing contact links and resume download are preserved. Existing site has no inquiry form; none was added, to avoid design changes. Instagram URL and certificate issuer text are carried over from the original; verify them before publication. Export JSON is a backup of records; no automatic restore button is supplied.

## Troubleshooting
- Sheet API returns success:false: run setup, ensure the deployment uses a current version and the sheet headers/JSON are intact.
- API shows sign-in page: choose Anyone, not restricted access, for the read-only deployment.
- Local 503: .env.local GAS_PUBLIC_URL missing or invalid; restart Vite.
- Netlify 503: set GAS_PUBLIC_URL in Functions environment, then redeploy. 502: check the /exec URL and permissions.
- Dashboard menu missing: refresh the spreadsheet. Admin access denied: sign in with the same Google account that ran setup.
- New image not visible: ensure direct HTTPS URL works without authentication, not a private Drive sharing page.
- Do not paste tokens or private credentials in the CMS fields or commit .env.local.

Verification: JSX syntax parsed, server/admin JavaScript syntax checked, original CSS/asset bytes and JSX className strings compared. Real Apps Script/Netlify deployment and production build must be verified on your machine/account; the original ZIP included Windows-only native packages, not usable for a Linux build in this environment.
