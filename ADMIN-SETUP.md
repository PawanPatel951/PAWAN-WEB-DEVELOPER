# Website admin entry
Merge these files into the existing CMS project. Keep all other files and existing .env.local values.
1. Replace Code.gs in the bound Apps Script editor. Keep Seed.gs and Admin.html. If setup has not run, run it once from the editor as the sheet owner. Keep the sheet restricted.
2. Keep your existing public read API deployment and GAS_PUBLIC_URL. If not deployed yet, deploy the web app Execute as Me, Anyone, with no query parameter for public reads.
3. Create a separate new web app deployment for admin: Execute as Me, Who has access Only myself. Copy its /exec URL. Test it with ?admin=1 in the owner account, and test signed out that access is denied. Never use the public URL as the admin URL.
4. Set VITE_ADMIN_URL to the private /exec URL (without ?admin=1) in .env.local; restart Vite. Visit http://localhost:5173/admin. Click Open secure dashboard. Google handles authentication; the editor opens on the Google-hosted URL, not inside the portfolio origin.
5. On Netlify set VITE_ADMIN_URL for builds, retain GAS_PUBLIC_URL for functions, deploy updated code. /admin and /admin/dashboard both serve the entry page. No custom password or public write endpoint is added.
6. Edit a project and reload the public site to test. No live credentials or deployment were available for testing.
