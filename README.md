# Robotics Workbench

Static personal workspace hosted on GitHub Pages.

## Save across devices

1. Open **Connect GitHub** and follow **Create a GitHub token**.
2. Create a fine-grained token for `streeetspirit/learning-robotics` only, with repository **Contents: Read and write** permission and an expiration date.
3. Paste the token into the site. It remains only in the current tab's memory; reconnect after a reload.
4. Edit normally, then click **Save to GitHub**. Wait for the saved confirmation before switching devices.

Every new page load reads `workspace.json` from GitHub. No token is needed to read the public workspace. An already-open page can load the shared copy through the connection dialog, or refresh to merge independent changes. All workspace data, including journal photos, is public in this repository and its Git history.

An SSH key works for pushing source from a computer, but cannot be used directly by a static browser app. No secret should be added to the source or `workspace.json`.

Local edits survive failed saves. Independent changes merge; conflicting edits to the same field stop the save. Download a backup before choosing **Load shared copy** and reapply the conflicting edit. Old pre-sync browser data is preserved as a downloadable backup under **Recover previous browser data**. Backup restore is local until **Save to GitHub** is clicked.

Photo-heavy workspaces have a conservative size limit for GitHub's inline Contents API. Export a backup and remove photos if the site reports that limit.

## Development

Run `python3 -m http.server 8765` and open http://localhost:8765.
Run `node --test sync.test.mjs` for merge, Unicode, and API contract tests.

`data.js` supplies offline/default content. `workspace.json` is the shared source of truth after a successful fetch. GitHub Contents API writes use the file SHA to reject concurrent changes. The initial restored content matches the owner's November 27, 2026 screenshots.
