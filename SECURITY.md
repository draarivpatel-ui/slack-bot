# Security policy

## Reporting a vulnerability

Use the private GitHub Security Advisory form at [Report a vulnerability](https://github.com/draarivpatel-ui/slack-bot/security/advisories/new). Do not open a public issue, pull request or discussion with exploit details.

Never include a live secret, token, cookie, private key, victim hostname or proprietary payload in a report. Use synthetic values and redacted transcripts.

## Supported versions

| Version | Status |
| --- | --- |
| latest `main` | Supported |

Security fixes are applied to the latest state of the default branch.

## Scope

This policy covers the Socket Mode Slack bot, slash command parsing, mention handling, external fact requests, environment validation, the interactive browser sandbox and the documented token setup.

In scope:

- A leak or unsafe logging path for Slack tokens, signing secrets, user identifiers or workspace data.
- A command injection, prototype pollution or input-validation flaw reachable through slash command text or mention content.
- A cross-site scripting or HTML injection path in the browser simulator through command input, rendered responses or socket inspector output.
- A fact API response handling flaw that causes attacker-controlled script execution or unsafe local network access.
- A dependency or installation-chain flaw with a specific exploit path through this repository.

Out of scope:

- Vulnerabilities in Slack, the Slack Bolt framework, browser engines or the public fact APIs without a specific exploit path through this repository.
- Rate limiting, unavailable fact APIs or bot downtime that does not create a security impact.
- Damage caused by modified copies of the bot or simulator that do not come from this repository.

## Coordinated disclosure

- Acknowledgment: within 3 business days.
- Initial triage: within 14 calendar days.
- Fix or mitigation target: within 90 calendar days for confirmed reports.
- Coordinated public disclosure: up to 90 days by default, adjusted by mutual agreement when exploitation or user risk requires a different date.
