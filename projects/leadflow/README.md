# LeadFlow · Atlas Works

A synthetic customer acquisition and service-business pipeline laboratory. Mobile detailing is the illustrative domain. No real people, leads, accounts, outreach, advertising, or production CRM data are used.

[Open the live demo](https://atlasworks.dev/projects/leadflow/).

## Run locally and test

Open `index.html` in a browser with the adjacent JavaScript and CSS files, or run `python3 -m http.server 8000` from this directory and open localhost:8000. No dependencies, credentials or databases required.

```sh
node test.js
node ../../scripts/build-gallery.js
```

The 30 engine assertions verify normalized intake, idempotency, pending review, two vehicles for one contact, rejection of invalid input, scoring, pipeline transitions, first-touch attribution, actual revenue, and a simulated CRM export. GitHub Actions runs the tests and checks the gallery output. Browser verification is separate.

## Try it

1. Inject Thumbtack new inquiry. A unique opportunity is created.
2. Replay the last delivery. The event journal records a retry; no new receipt, lead, or modeled source cost.
3. Inject Website same request. Review the probable match. Merge it to preserve both receipts, or keep it separate when a human confirms another job.
4. Inject Same contact, different vehicle. It becomes an independent opportunity.
5. Progress a lead through Qualified, Quoted, Booked and Completed. Enter synthetic quote and realized amount at the relevant stages; the dashboard changes.
6. Try Google, Meta, CSV, CRM and Manual prospect. For a fictional prospect, research fit and contact permission; never assume outreach is authorized.
7. Preview a versioned CRM JSON packet, including receipt provenance. Nothing is sent.
8. Reset restores the demo seed only in the current browser.

## Architecture and integration roadmap

```
Synthetic source fixture -> normalize -> deduplicate receipt
                            -> possible-match queue -> reviewed opportunity
                            -> manual stages -> analytics and JSON handoff
```

- `fixtures.js`: provider-shaped fictional scenarios. These are simplified, deliberately not exact vendor payloads or production webhook implementations.
- `engine.js`: provider adapters, domain events, opportunity/review rules, scoring, first-touch attribution and handoff contract. No DOM/storage/network dependency.
- `app.js`: browser UI and local storage adapter.
- `index.html` / `styles.css`: responsive, accessible interface and portfolio navigation.
- `test.js`: pure engine acceptance tests.

The normalized fixture is a receipt with source, external inquiry ID, delivery ID, received timestamp, fictional contact, service/vehicle, service-area fit, urgency, budget, intent, and modeled acquisition cost. The opportunity is independent from its receipt(s). Provider retry IDs and provider inquiry IDs are idempotent within source. Exact email + service + vehicle on active opportunities creates a review candidate. This conservative heuristic avoids merging separate vehicle requests; legitimate repeat requests with identical fields may need manual separation. Same contact across different requests is not inherently a duplicate.

Conversion = unique opportunities ever marked Booked / unique opportunities. Completed revenue is recorded separately. First-touch attribution assigns bookings and revenue to the lead's initial source. Paid receipt costs are tracked by their actual source, including cross-channel receipts, without charging replays. Cost is fictional, not an API-sourced fee. The gross revenue less modeled source cost is neither profit nor ROAS. A transparent score sums fit (35), timing (25), synthetic budget (25), and inbound intent (15), not a calibrated prediction or protected-attribute inference.

## Research and future provider adapters

These are possible future integration paths, subject to account authorization, platform eligibility, current API versions, and provider-specific verification. No live connections are configured.

- [Thumbtack Partner Platform](https://developers.thumbtack.com/docs/overview) and [self-serve webhooks](https://developers.thumbtack.com/docs/pro-integrations/self-serve-webhooks): incoming lead, message and review events can be delivered for a particular pro; partner API paths support broader workflows. Validate shared authentication headers server-side, acknowledge promptly, deduplicate by negotiation ID and distinguish bookings/status from inbound inquiries. Do not assume an incoming lead is a job or refund.
- [Google Ads lead-form webhook](https://developers.google.com/google-ads/webhook/docs/implementation): validate the configured key and deduplicate by lead ID. Use actual provider field mappings and test delivery when authorized.
- [Meta lead webhooks](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-leadgen/): receive notification, verify provider authenticity, retrieve lead via authorized Graph API scopes; handle token expiry and access revocation. Mock fixture represents retrieved lead data, not a real Meta notification.
- Website form: validate input, apply spam controls and rate limiting, obtain contact permission and record acquisition metadata.
- CSV: add a reviewed mapping and import preview, file size limits, encoding handling, schema validation, deduplication, and import batch provenance. This prototype simulates one normalized row; it is not a CSV upload tool.
- CRM: establish an authorized integration contract and map opportunity IDs and status updates. JSON preview is not live sync; no customer data transfer in this demo.

### Private backend (future)

Potential Supabase tables: organizations, source_connections, contacts, opportunities, receipts (unique organization/source/external_id), possible_matches, opportunity_events, acquisition_costs, and crm_outbox. Use tenant-scoped RLS, separate service credentials, server-side validation, unique constraints and transactional ingest/merge. Preserve append-only event provenance; minimize PII and retention. Build provider-specific webhook handlers with replay protection, bounded retries, queue/outbox, audit logs, consent-aware outbound actions and deployment secrets. Pilot only with explicit business approval after mapping current workflow using anonymized examples. A separate private environment is required for real customer data; never feed live payloads into AtlasWorks.dev.

## Limitations

This is a synthetic browser-local prototype, not a CRM or production lead generator. No real scraping, campaigns, third-party OAuth, live lead retrieval, CSV uploading, backend multi-user persistence, inventory, or automated outreach. Rules are illustrative and must be validated before deployment. Data persists in one browser where local storage is available; browser reset deletes only the demo workspace. No personal, proprietary, or customer information belongs here.
