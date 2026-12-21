# Pawan Patel — Creative Portfolio V7 — Glass Admin & Resume Builder

Expanded reference-inspired creative portfolio using React + Vite, AOS, self-hosted fonts, CSS design tokens, and the original project screenshots. The homepage has a full hero, About section, Services, Projects, Experience, Education, Skills, Certificates and Contact. The original archive is not required and has not been modified.

## 1. Run on Windows / VS Code

Install Node.js 22.12+ (or Node 24 LTS). Open this folder in VS Code and run:

```powershell
npm install
npm run dev
```

Open http://localhost:5173. The public portfolio works immediately. To enable /admin, configure both emails and keys through Google Sheet → Portfolio CMS → Admin settings. Follow [ADMIN-SETUP.md](ADMIN-SETUP.md) for the one-time website connection. There is no terminal credential setup.

## 2. Update without touching components

**Upgrading from V6?** Read V7-UPGRADE.md. Keep your existing .env.local, Sheet and login settings. No key reset is needed.

The glass-style dashboard includes Profile, Projects, Skills, Services, About, Education, Certificates, Contact and Experience & Resume. Upload photos from a phone or PC to Google Drive. Set project order numerically; the first five published projects show on the home page and the complete collection is at /projects. Add, edit, hide/publish, delete or reorder content. Save changes writes to the existing Google Sheet and requires a logged-in account. Export a full backup; import a section JSON to restore and save it after confirmation. Existing image references stay intact. New photos are selected with a file input and uploaded to the owner Google Drive.

To preview the professional, text-selectable resume, open **/resume**. It pulls name, skills, contact, education, certificates and selected projects from portfolio content. The Experience & Resume tab includes five resume templates, live preview, personal details and resume-only skills/education/certificates, experience, selected projects, color, font, page size and PDF download. The public profile is not overwritten by resume-only settings. For custom project descriptions, use Projects → Description. PDF is generated automatically at build time. The dev or online CMS version can regenerate a PDF from the current data. Internship duration was left blank because the source did not provide a reliable date; enter the correct dates in the Experience & Resume tab.

## 3. Build and deploy on Netlify

```powershell
npm run test
npm run build
npm run preview
```

Netlify settings: build command `npm run build`, publish directory `dist`, functions directory `netlify/functions`. The build pre-renders / and /resume into static HTML and creates `dist/Pawan_Patel_Resume.pdf`. Existing project links are retained from your supplied project. Deploy only when ready.

The static snapshot in src/data/portfolio.json is a fallback. With the Google CMS enabled, the public site refreshes online content after first paint.

## 4. Optional online CMS (Google Sheets; no new database)

The Google Sheet remains the CMS. The Sheet owner sets email addresses and secret keys in the new Admin settings menu, without running a terminal setup command or copying password hashes. Copy the generated connection settings once into the server environment; see [ADMIN-SETUP.md](ADMIN-SETUP.md). Each allowed email has its own OTP and secret-key login, with independent sessions.

The public portfolio remains static-first. The server-only bridge authenticates the Google API requests. Actual Google/Netlify configuration and live email delivery need your own account.

## 5. Performance

- Pre-rendered HTML for home, all projects and resume (visible before hydration); no initial API dependency.
- Optimized WebP images; below-the-fold images lazy-load.
- CSS hover effects and AOS scroll animations; AOS JavaScript loads separately after hydration.
- Two local WOFF2 fonts, no remote font request.
- Reduced-motion preference respected; pre-rendered content remains visible without JavaScript.
- PDF library and editor are separate from the initial bundle.
- Optional CMS endpoint uses edge/browser caching, request deduplication and stale fallback.
- 0.2-second response is a target, not a guaranteed end-to-end load time; network, device and hosting affect real results.

## 6. File map

- `src/data/portfolio.json` – editable content snapshot
- `src/data/content.js` – image mapping, project settings and resume data derivation
- `src/components/Portfolio.jsx` – public sections
- `src/components/Resume.jsx` – resume preview
- `src/cms/resumeGenerator.js` – simple PDF generation
- `src/components/Admin.jsx` – secure dashboard UI
- `server/` – private Google auth API
- `netlify/functions/admin.mjs` – production auth endpoint
- `apps-script/Auth.gs` – Google email OTP and protected CMS operations
- `apps-script/Settings.gs` and `AdminSettings.html` – owner-only Google Sheets credential dialog
- `src/index.css` – theme and responsive layouts
- `netlify/functions/portfolio.mjs` – optional public CMS proxy
- `apps-script/` – Google Sheets CMS

AI-assisted content/design refinement was used while building the portfolio. There is no live AI chatbot or paid API dependency, because it adds latency and unnecessary complexity to this use case.

## Safety

Do not commit actual `.env` files, keys, credentials or private business/customer data. The admin dashboard project image was cropped to avoid exposing business financial details.

### Local verification

Run `npm run test` and `npm run build` before deployment. Tests cover content validation, authentication, OTP expiry and attempts, session enforcement, protected saves and Google Apps Script behavior using mocked services. Live email delivery and online deployment are not verified without your account.
