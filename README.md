# Robotics Workbench

A read-only public journal of my robotics and electronics learning, hosted on GitHub Pages.

## Update the journey

Edit `workspace.json`, commit, and push to `main` using your existing Git/SSH setup. GitHub Pages publishes the updated data with the site. Refresh the website after deployment to see it.

- `entries`: journal entries (`id`, `date`, `title`, `project`, `notes`, `results`, `lessons`, `photos`). Use a unique ID and a `YYYY-MM-DD` date; `project` links to a project ID or is empty.
- `projects`: experiment descriptions, requirements, ratings and status.
- `phases`: learning-path descriptions and weekly milestones.
- `parts`: inventory.
- `schedule` and `weekChecks`: weekly rhythm and completed sessions, keyed by the Monday date.
- `phase` and `focus`: current learning focus.

The website reads only the published `workspace.json`. It does not read or write browser-local journal data, accept credentials, or update GitHub. Existing browser-local data from the former editor is left untouched but does not affect the public site. Browsing filters change only the current view.

`data.js` supplies track labels and reference resources. All journey content belongs in `workspace.json`.

## Preview

Run `python3 -m http.server 8765` and open http://localhost:8765.
Validate JavaScript with `node --check app.js` and JSON with `python3 -m json.tool workspace.json > /dev/null`.
