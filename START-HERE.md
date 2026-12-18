# Lifekare Diagnostic Lab | Chagallu

## What this ZIP does

One public catalogue and one password-protected lab editor. Visitors can search, filter, estimate totals, see directions and call to arrange a visit. The editor manages contact details, prices, new tests, packages and visibility. Each save updates the same Cloudflare site when visitors refresh. Some navigation labels are also available in Telugu. Test descriptions stay in the language entered.

This is a portable version of the private Lifekare catalogue, seeded with 15 sample tests and four sample packages. It uses its own database and password. Changes made on your private ChatGPT site, an exported HTML file or your old GitHub Pages website do not synchronize with this deployment. Review all prices and contacts. No patient accounts, online reservations, payments or report storage are included. Never type patient information into the editor.

## Try it first

1. Extract the ZIP. Open the Lifekare folder.
2. Open public/index.html in Chrome for a quick visitor preview. This file alone cannot save changes.
3. To try both roles install Node.js 24 LTS from https://nodejs.org/. In Windows open the folder containing package.json, click the address bar, type cmd and press Enter.
4. Run node scripts/local.mjs and keep the terminal open. No npm install required. The local editor uses a new random password printed in that terminal each time you start it. Keep it private.
5. Open http://127.0.0.1:8787/admin and enter the temporary password. Use http://127.0.0.1:8787/ for the visitor page. Test with a fictional test, then hide it. Press Ctrl+C to stop. Local edits are saved in local.sqlite on that computer only. Do not upload this database. For live edits use the deployed admin page below.

## Publish with automatic updates

Use a computer for initial setup. Use the free plans only. The intended cost is ₹0 within your account's free limits. Review current quotas and terms before use. Do not accept paid upgrades, add billing methods or use paid add-ons. No Supabase or Google OAuth setup is needed for this catalogue.

### 1. Upload the project to GitHub

1. Sign in at https://github.com/new and create a private repository named lifekare-catalogue. Keep your existing Lifekare repository untouched.
2. Select uploading an existing file, or Add file → Upload files. Drag the contents inside the extracted Lifekare folder into the upload area. Include source, scripts, public, schema.sql, package.json and START-HERE.md. Keep public/_worker.js inside public. Do not upload the ZIP itself or any SQLite files, passwords or exports.
3. Commit. Check that package.json and schema.sql are visible at the top level. If there is an extra Lifekare folder, either move its contents up or set Cloudflare's root directory to Lifekare. Enable MFA for GitHub and Cloudflare.

### 2. Create the catalogue database

1. Sign in at https://dash.cloudflare.com/ and select the intended free account. Find D1 SQL Database under Storage & Databases, or search the dashboard for D1.
2. Create a database called lifekare-catalogue. Open its Console.
3. Open schema.sql on your computer with a text editor. Copy its three CREATE TABLE statements into the Console and execute. If only one statement is accepted at a time, run each line separately. These statements are safe to rerun.
4. Verify that directory, sessions and attempts exist. They start empty. Initial catalogue rows come from the source files until the first admin save.

### 3. Create your Cloudflare Pages site

1. Open Workers & Pages → Create application → Pages → Connect to Git or Import an existing Git repository. Choose Pages with Git integration. Do not use the static dashboard drag-and-drop uploader.
2. Connect GitHub and authorize only lifekare-catalogue. Choose main as the production branch. Use a free pages.dev name of your choice.
3. Set framework preset to None, build command to node scripts/build.mjs, build output directory to public and the root to the folder containing package.json. If needed set NODE_VERSION to 24. The prebuilt public/_worker.js is the Pages advanced-mode backend. It must be present in the deployment.
4. Select Save and Deploy. The first deployment can display a missing DB message until you complete the next step. Copy the actual pages.dev URL from the dashboard.

### 4. Connect storage and secure the administrator

1. Open the Pages project → Settings → Bindings (sometimes under Functions). Select Production → Add binding → D1 database. Set the variable name to DB in uppercase. Select the lifekare-catalogue database and save.
2. In Settings → Variables and Secrets select Production. Add a Secret named ADMIN_PASSWORD using a password manager to generate and save a unique random 32-character password. Accepted length is 24–256 characters. Select Secret or Encrypt, and save. Never put this value in GitHub, HTML, chat or a VITE variable. Use one trusted owner only. Never reuse the private site's login.
3. Open Deployments → latest production deployment → Retry deployment or Redeploy. Wait for success. Use the production URL, not a branch preview. Keep preview deployments disconnected from your production DB and password.
4. Open the new HTTPS address in a private browser window. You should see the catalogue. Append /admin to that same address to see a password form. If it shows the ordinary homepage at /admin, verify you chose Pages Git integration and the public output includes _worker.js. If it shows a database error, verify DB and schema.sql and redeploy. If it asks for ADMIN_PASSWORD configuration, verify the production secret name and length and redeploy.
5. Sign in, check the actual contact details and click Save details. Reload the production homepage on another device. Check the address and phone actions. Confirm all sample rates and package contents, or mark unverified services Hidden. Do not announce the site until you have verified it. Share only the homepage URL with visitors. Your existing GitHub Pages URL will remain a separate copy.

## Everyday editing from your phone

Bookmark the deployed /admin page. Sign in using the Cloudflare secret. The session lasts 30 minutes. Use Sign out when finished. If you forget the password, replace ADMIN_PASSWORD in Cloudflare, redeploy and sign in again. Failed attempts are throttled. Wait ten minutes after repeated failures.

| Task | Steps |
|---|---|
| Change address or directions | Contact & hours → edit Town and state plus Full address for Google Maps → Save details. Check the map result. |
| Change contact numbers | Enter 10 digits without +91 for both Phone and WhatsApp. Save details. |
| Edit email, hours or branding | Edit the fields in Contact & hours. Save details. |
| Change price | Tests & packages → search → Edit → Price in whole rupees → Listed at confirmed price → Save item. |
| Add new test | + Add test → name, price, category, visibility and description → Save item. Type a new category to create it. |
| Add a package | + Add package → set name and price → list included tests in Description → choose visibility → Save item. Package contents and prices are maintained independently. |
| Hide a service | Edit → Hidden → Save item. The editor retains the entry. |
| Export a copy | Download public page saves a single visitor HTML snapshot. It excludes hidden items and the admin editor. It cannot sync on its own. |

Save one form before changing another. New items start Hidden. Sample price is visible to everyone as an estimate. Use Listed at confirmed price only after approval. Use different names for different tests. If another editor saved first, refresh and apply your changes again. Updates are visible after page refresh.

## Checks and maintenance

Test both views on your phone. Confirm a private window cannot open the editor without signing in. Add and hide a fictional test, check its category and total, and sign out. Clear browser downloads on shared devices. Review Cloudflare usage regularly. The app stores the public directory as one document, capped at 90,000 bytes. For backup, securely export the directory table using D1's database tools before significant edits. Do not distribute session or login-attempt data. Maintain a separate secure backup of your public catalogue. Rebuilding the frontend preserves the saved directory while you keep the same D1 binding.

Developer commands from the project root are node scripts/build.mjs and node scripts/test.mjs. The included automated checks run against local SQLite and test credentials. Hosted routing, D1 configuration and login still need verification on your Cloudflare account. GitHub Pages alone cannot run the admin backend. Keep health data out of both versions.
