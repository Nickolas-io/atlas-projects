# Portfolio engineering standards

This repository is a public-facing engineering portfolio and collaboration laboratory. It demonstrates projects, not unreviewed scratch work. Every contributor, human or AI-assisted, should follow the same standards.

## Scope and privacy

- Only commit material explicitly intended for public release. Use fictional or clearly licensed example data. Never commit credentials, API keys, access tokens, private chats, customer records, employer documentation, confidential business materials, or sensitive personal information.
- Do not include content from another contributor's private workspace without explicit permission. Check license and attribution for third-party code, media, and datasets.
- Label examples, simulations, prototypes, assumptions, and limitations accurately. Do not present synthetic results as real-world performance.

## Project structure

- One project per directory under `projects/`, with a concise name and focused purpose.
- Every published web artifact page must have an easily visible, keyboard-accessible return link to `https://atlasworks.dev/`, styled like a navigation button and labeled “Back to Atlas Works” (or similarly clear). Use the `data-portfolio-home` attribute on the link. The gallery build validates its presence in each published HTML asset. Test the return navigation on desktop and mobile.
- Each project includes a README explaining the problem, how it works, how to run it locally, how to run tests, its current limitations, and a live demo URL if available.
- Keep source, tests, and configuration readable. Avoid unnecessary dependencies, generated garbage, unrelated files, and abandoned starter code.
- Document any prerequisites and use an example environment file with placeholders only. Never commit actual environment files or keys.

## Review workflow

1. Start with an issue or clearly scoped task and acceptance criteria.
2. Use a dedicated feature branch for collaborative changes, with descriptive commits.
3. Keep pull requests focused. Explain the change and provide reproducible verification evidence.
4. A second reviewer should inspect changed behavior and distinguish what passed from what remains unverified. If a review cannot be obtained, document that limitation; do not imply it happened.
5. Resolve failing checks and review comments before merging. Never force-push shared branches.
6. Update the project README and catalog when merging or releasing.

## Release gates

- Run appropriate automated tests. Record actual commands and results; a test suite must exercise important happy paths, edge cases, and failures.
- Test the deployed entry point and relevant user interactions before calling a demo complete. If a browser or environment could not be tested, explicitly state that fact.
- Check for secrets, privacy-sensitive material, unsafe content, broken links, accessible controls, and obvious desktop/mobile layout problems.
- Publish a stable live link only after deployment is ready and the intended audience can access it.
- Describe the artifact honestly: purpose, important features, technology, test coverage, and limits. Don't claim a certification, security audit, real-world efficacy, or performance numbers without evidence.
- Preserve code quality and reproducibility over artificial complexity. A small finished project is more valuable than a sprawling unfinished platform.

These are repository-wide contribution standards. Enforceable branch protections and required CI checks should be configured separately by the repository owner; this document alone does not enforce them.
