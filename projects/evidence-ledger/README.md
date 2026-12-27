# Evidence Ledger · Atlas × Alfred

A portable synthetic claim/evidence verification prototype. [Open the live demo](https://atlas-projects-gamma.vercel.app/projects/evidence-ledger/) or open `index.html` locally in a browser. No external requests, accounts, secrets, or backend.

## Run tests

`node test.js` — 14 assertions covering evidence freshness, support, contradiction, unknown and invalid records.

## Rebuild

`node build.js` creates the single-file `index.html` by embedding `engine.js` in the template `shell.html`.

## Limitations

Evidence review is user-marked. A valid reference is not proof the source exists or supports a claim. State is browser-local, with JSON import/export for handoffs. Do not enter sensitive or production information in a public demo.
