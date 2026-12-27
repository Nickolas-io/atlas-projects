# Deploy the project gallery

Use a single Vercel project named `atlas-projects`, linked to `Nickolas-io/atlas-projects` with the default production branch `main` and root directory set to the repository root. Framework preset: Other. The checked-in `vercel.json` sets the build command and output directory. No dependencies or secrets are needed for the first static demo.

Canonical public URL: [atlasworks.dev](https://atlasworks.dev/). The original Vercel hostname remains available for existing links. Keep new demo links under `https://atlasworks.dev/projects/<slug>/`.

Run `node scripts/build-gallery.js` locally. The generated `dist/index.html` is the catalog; `dist/projects/evidence-ledger/index.html` is the first website. Only explicitly listed files from `catalog.json` are copied into the public output. Never list private or sensitive files there.

To add a new static artifact, include its project documentation, source and tests under `projects/<slug>/`; list the approved deployable assets in `catalog.json`; test the build on a branch; then merge the reviewed change. Backend-enabled apps can use independent projects if needed.
