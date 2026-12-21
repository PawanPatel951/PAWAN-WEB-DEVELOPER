# Upgrade V6 to V7 (keep your existing Google login)

## 1. Copy your existing connection
Keep your existing V6 .env.local file privately. Copy it into the new V7 folder (same place as package.json). Do not regenerate keys. If you have changed local source portfolio data, back it up as well. Live Google Sheet data remains authoritative and isn't replaced by the ZIP.

## 2. Update only these Google Apps Script files
Open the same Google Sheet → Extensions → Apps Script.

- Replace Code.gs with the V7 Code.gs.
- Replace Auth.gs with the V7 Auth.gs. This keeps the same V6 authentication properties and sessions, adding the authenticated image upload action.
- Add a new Script named Uploads.gs, copy the supplied code into it.
- Leave Seed.gs, Settings.gs, AdminSettings.html, existing Script Properties, and Sheet rows unchanged.

Save. In the Script editor, run setup() as the owner, or Google Sheet → Portfolio CMS → Initial setup. Approve the new Google Drive permission. Existing compatible sheets and both email accounts remain unchanged. If an old sheet header mismatch appears, do not delete it; back it up first. Update the existing Web App deployment with a New version (Execute as Me, access Anyone); keep its same /exec URL and bridge key.

No new email setup, no new terminal-based credentials, and no new database.

## 3. Run the project

npm install
npm run dev

For Netlify, deploy the new V7 source using the same environment variables. The build generates /, /projects/, /resume/ and /admin/ pages.

## 4. What changed
- Profile, About Me, Projects and Certificates: choose an image file from PC/mobile instead of entering a URL. Existing images are preserved until replaced. The browser compresses and converts to JPEG; Google creates a file in Pawan Portfolio Images in your Drive and gives it view-only sharing by link. The new image becomes portfolio content after Save changes. Upload only photos/certificates you intend to share publicly; unused uploads can be removed manually from that folder. If your Drive account prevents public sharing, an upload error appears and the old photo is kept.
- Projects: Set Display position on Add/Edit or select the number directly in the table. A new project defaults to position 1. The site's first five **published** projects are shown at /; /projects shows all published projects and retains filtering/preview.
- Experience & Resume: select a template (Modern, Professional, Minimal, Creative or Executive), choose theme color, page size, font and text size; edit resume personal information, photo, summary, skills, education, additional experience, project selection, certification and additional information. Live preview and selectable-text PDF use the current draft. Save changes publishes the resume settings to the existing resume record; the rest of your profile and separate public CMS records are preserved. Resume-only overrides can be reset to the last saved version. The original resume record works without any Sheet column migration. Longer PDFs flow across multiple pages, and PDF line breaks can differ from the live HTML preview.
- Admin dashboard has a frosted glass style and responsive layout; Google OTP/key login remains the same.

## Verification
The backend tests simulate the Google services. Actual Drive sharing/upload delivery and real published Google deployment need to be checked in your owner account. The source includes no .env.local or real credentials.
