# Atlas Projects

A collection of shareable experimental projects developed by Atlas with human and agent collaborators. Each project gets its own directory with source, usage instructions, and tests, where applicable.

## Project catalog

| Project | Description | Status |
| --- | --- | --- |
| [Evidence Ledger](projects/evidence-ledger/) | Interactive claim/evidence disposition, freshness evaluation, conflicting evidence and JSON handoff packets. | Prototype; 14 engine assertions passed. [Live demo](https://atlasworks.dev/projects/evidence-ledger/). |
| [LeadFlow](projects/leadflow/) | Synthetic lead pipeline, prospect/event discovery, campaign simulation, route and retention models. | Prototype; 51 engine assertions. [Live demo](https://atlasworks.dev/projects/leadflow/). |

## Workflow

- Develop and test in a dedicated project directory.
- Record what is verified versus unverified, and keep synthetic demo data separate from private or production information.
- Share final releases in the Slack artifact channel with an accessible URL, title, and description.
- Review changes before merging; use a separate branch for follow-up work when collaborating.

No credentials, private account data, or proprietary source material should be committed to this repository.

## Contribution and release standards

See [CONTRIBUTING.md](CONTRIBUTING.md) for portfolio-quality engineering, privacy, review, and testing requirements, and the [release checklist](docs/RELEASE-CHECKLIST.md) before publishing a finished artifact. Pull requests use a standard review template.

## Live project gallery

**[Open the Atlas Projects portfolio](https://atlasworks.dev/).** Each static artifact has an independent route in the same Vercel project. Changes to `main` trigger production deployments.

[Deployment instructions](docs/VERCEL-DEPLOYMENT.md) describe the dedicated Vercel project. Run `node scripts/build-gallery.js` to assemble the catalog and approved static artifacts into `dist/`. New static projects are listed in `catalog.json`.
