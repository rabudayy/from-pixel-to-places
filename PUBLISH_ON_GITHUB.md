# Publish From Pixel to Places for other people

This package retains the original exhibit interface and graphic assets. It adds GitHub Pages automation, so anyone with the link can visit the site. The **no-API** ChatGPT option is a manual handoff: each visitor uses their own ChatGPT account, then imports an analysis to the graphical app. There is no automatic ChatGPT inference on GitHub Pages.

## The simplest method on Windows (GitHub Desktop)

1. Extract the ZIP. Do not upload the ZIP itself as a single file.
2. Install **GitHub Desktop**: https://desktop.github.com/ and sign in with your GitHub account.
3. Open GitHub Desktop. Select **File → Add local repository**, and choose this extracted `From_Pixel_to_Places_Public_GitHub` folder. If it says this is not a Git repository, select **Create a repository here**. Use the name `from-pixel-to-places`. Make sure you create the repository **inside this folder** (not in another empty location), and commit the app files.
4. Click **Publish repository**. Uncheck **Keep this code private** so that the site can be shared publicly. Do not commit secrets or `.env` files.
5. Open your GitHub repository in your web browser. Go to **Settings → Pages → Build and deployment**. Select **GitHub Actions** under **Source**.
6. Go to the **Actions** tab. Open **Publish From Pixel to Places**. If it hasn't published after enabling Pages, click **Run workflow** on the `main` branch. Wait for a green check.
7. Visit `https://YOUR-USERNAME.github.io/from-pixel-to-places/` and share that link with others. GitHub will also show the exact live URL under **Settings → Pages**.

GitHub Pages documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
Vite static deployment: https://vite.dev/guide/static-deploy

## For visitors: how to use the analysis without an API key

1. Open the published website on a desktop/laptop browser.
2. Go to **Station 05 — Latent Archaeology**, upload an image, and click **Analyze with ChatGPT**.
3. A research brief is copied to the clipboard. Open ChatGPT in the new tab (or click **Open ChatGPT**), sign in to *your own* account, paste the brief, **attach the same image**, and send.
4. Ask ChatGPT to return **one JSON object, with no Markdown fences**, if it outputs prose instead.
5. Return to the website, open **Import ChatGPT analysis as JSON**, paste the JSON, and click **Display report + revised prompt**. Station 06 can use the returned revised prompt.

Visitors do not need GitHub accounts to use the published website. They do need ChatGPT access for AI analysis, and use is subject to their ChatGPT plan's usage limits.

**Privacy:** Selecting an image in the GitHub website keeps it in the browser. The visitor decides whether to separately upload the image to ChatGPT. Avoid uploading identifiable or sensitive field research photographs without appropriate permissions. No model API key or secret is shipped with this app.

## What the public site cannot do

GitHub Pages is **static hosting**. It cannot run an MCP server, and the site cannot silently use this ChatGPT conversation as a shared AI backend. Fully integrated, model-powered analysis that returns results automatically requires either (1) hosting the included MCP server and distributing an approved ChatGPT app to eligible users, (2) a separate AI model service/API, or (3) a suitable browser-run vision model, with significant hardware/performance limitations.

The app's MCP code is retained under `mcp/` for future distribution as a ChatGPT app; it is *not* used on GitHub Pages.

## Build check

GitHub Actions runs `npm install --no-audit --no-fund` and `npm run build:web`, then publishes the `dist/` folder. The `vite.config.ts` uses a relative base path so assets load under the repository subpath. A real installation and build could not be completed in the file-preparation environment because its npm registry network access was unavailable. The first GitHub Actions run is the live build check.
