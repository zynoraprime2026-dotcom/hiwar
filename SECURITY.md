# Security and privacy

Hiwar is an independently developed Arabic-learning product within **HAQQEOUS
Technologies**. It has no learner account system and does not use analytics or
advertising trackers. Its web and desktop application stores learner progress locally.
The shared AI tutor uses a serverless endpoint to protect the provider API key from
being exposed in the browser.

## What is stored, and where

| Data | Where it lives |
|---|---|
| Streak, daily goal, vocabulary, corrections and chat history | `localStorage` on the learner's device |
| Personal AI provider API key, if configured | `localStorage` on the learner's device |
| Exported backup file | Only where the learner saves it; the personal API key is removed before export |
| Shared tutor provider API key | Server-side deployment environment variables; not sent to the browser |

## Network and AI processing

- Guided practice, the dictionary and locally stored progress can be used without an AI
  request, and the app shell is designed to work offline after it has been cached.
- When a learner uses the shared AI tutor, the conversation is sent to Hiwar's
  serverless tutor endpoint. The endpoint forwards the messages to the configured AI
  provider to generate a response.
- The endpoint does not intentionally write conversation bodies to a database or log
  them in application code. This is not a guarantee about processing or retention by
  the external AI provider; the provider's terms and privacy policy apply.
- When a learner configures a personal provider key, requests go directly from the
  app to that provider. The learner is responsible for reviewing the provider's
  privacy and data-handling terms.
- Local chat history remains on the device until the learner clears app data or uses
  the app's available data-management controls.

## Hardening currently present

- A Content-Security-Policy in `index.html` restricts script and framing behaviour.
- Third-party assets are vendored and served locally rather than loaded from a CDN.
- The desktop renderer uses sandboxing and context isolation, with Node integration
  disabled.
- `vercel.json` sets security-related response headers and a microphone permissions
  policy.
- The service worker does not cache cross-origin responses.
- The shared tutor endpoint validates the required system prompt, rejects oversized message arrays, bounds retained history and per-message length, and caps output tokens.
- Each upstream AI-provider attempt has a 15-second timeout; transient 429/503 responses receive one bounded retry.
- Automated tests cover tutor request validation, prompt preservation, limits, safe provider errors and retry behaviour. CI runs these tests alongside repository checks and a static-site smoke test.

## Important operational limitation

The endpoint's per-IP and total-usage counters are held in process memory. Serverless
instances do not share that memory, so these counters are best-effort controls and
must not be treated as a reliable global spending cap. Configure provider-side usage
budgets and alerts. A durable shared rate-limit and usage-control store is a required
future hardening task before relying on the shared tutor for significant public usage.

## Learner responsibilities

- Treat a personal API key like a password and use provider-side spending limits.
- On a shared device, clear the browser or desktop app data when finished.
- If a key is exposed on a shared or public computer, revoke it with the provider.

## Reporting a problem

Please use GitHub's **Security → Report a vulnerability** for private vulnerability
reports rather than posting sensitive details in a public issue.
