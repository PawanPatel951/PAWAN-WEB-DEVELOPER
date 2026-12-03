# Pawan Patel Portfolio — Updated

## Start locally
1. Install Node.js 20.19+ or newer compatible with Vite.
2. Run `npm install` in this folder.
3. Run `npm run dev` and open the local URL shown.
4. Build for deployment: `npm run build`. Deploy the generated `dist` directory to Netlify/Vercel.

## IMPORTANT: WhatsApp number
At the top of `src/App.jsx`, edit `WHATSAPP_NUMBER` to the number that **actually uses WhatsApp** and should receive customer chats. The supplied portfolio uses `918696632951` (previously provided as a customer-care number), but your WhatsApp Business number may be different. The website WhatsApp buttons only work if the configured number can receive WhatsApp chats.

## WhatsApp sharing preview
The site has Open Graph metadata for WhatsApp link previews, and uses `public/portfolio-preview.jpg`. After deployment, replace that image with a branded 1200 × 630 image, and update the `og:image` tag in `index.html` to the full public HTTPS URL (e.g. `https://your-site.netlify.app/portfolio-preview.jpg`) for reliable preview on WhatsApp. WhatsApp may cache previews.

## Notes
- Existing project screenshots and URLs from the uploaded project were preserved.
- The project cards are filterable and feature a gallery with keyboard navigation.
- The resume points to `src/assets/Resume.pdf`.
- The live links and Instagram/LinkedIn URLs should be verified after publishing.
- A website is not hosted automatically by uploading this ZIP. Publish to a hosting provider and share the deployed public URL on WhatsApp.

## Latest light-theme update
- A bright white, blue, violet and pastel visual theme has replaced the dark theme.
- The About and Services sections have new custom-generated illustrations.
- The portrait is presented in a modern asymmetric card with floating accent labels.
- Certificate thumbnails and “View certificate” buttons launch a centered modal lightbox. Click outside, click X or press Escape to close. “Open original” is also available.
- If the local build reports missing native Rolldown bindings, remove `node_modules` and re-run `npm install` on your own system, then `npm run build`.
