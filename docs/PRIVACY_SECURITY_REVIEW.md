# Consumer privacy, recovery and launch review

Review date: 9 November 2026. Scope: the deployed consumer API and React application, not the retained legacy integrations. This is an engineering assessment, not a legal opinion, penetration-test certificate or statement of worldwide compliance.

## Verified controls

The consumer API scopes records to the authenticated user, serializes related writes in PostgreSQL transactions and checks mutation origins. Cookies are HTTP-only and secure in production. Passwords are hashed; refresh and recovery tokens are stored as hashes. Password resets are expiring and single-use, and revoke sessions. Backend tests cover cross-account access, token reuse, duplicate purchases, data erasure and XP reversals. CSP, framing restrictions and no-store API responses are configured. No advertising analytics or external font requests are part of the consumer bundle.

Production Prisma query/error payload logging is now disabled even if DB_LOG_QUERIES is accidentally set. This prevents raw ORM diagnostics from putting query arguments in application logs. Provider/platform logging still requires its own access and retention review. The public privacy, terms, security and support pages describe actual product behaviour and retain statutory customer rights.

## Recovery evidence and current limits

Neon project `old-fog-03221545` is on `free_v3` in `aws-eu-central-1` (Frankfurt). The configured history window is 21,600 seconds (six hours). No recurring snapshot schedule was configured. One manual production snapshot was created: `snap-muddy-bird-b9siag0l`, 9 November 2026 at 10:49 UTC, expiring 9 December 2026 at 00:00 UTC. It is a point-in-time copy, not a recurring backup or a second-provider disaster-recovery system. No full restore drill has been completed in this review.

The owner explicitly chose to remain on the free plan until AWS credits are approved. Do not enable paid Neon features. Neon's free plan limits recovery to up to six hours or 1 GB of changes, and includes one snapshot. Check [current plan limits](https://neon.com/pricing) and the [history-window documentation](https://neon.com/docs/postgres/backup-restore/history-window) before relying on recovery. Account compromise, delayed discovery and provider loss remain recovery risks. Git contains application source, not customer database backups.

Before an AWS move: select an approved region and service; configure encryption, private database networking, least-privilege application access, automated backup retention, budget alerts and independent backup copies; restore into an isolated environment; reconcile counts and migration history without printing personal data; test sign-in, calculation, export and deletion; then make a controlled connection cutover with a documented rollback. Do not move customer records into Git, chat, test traces or a developer's unencrypted files.

## Unresolved launch controls

| Area | Evidence and required action |
| --- | --- |
| Recovery | Six-hour history plus the single dated snapshot is insufficient for a no-data-loss promise. Establish approved recovery objectives, recurring backups and a timed restore drill. |
| Non-production copies | Existing Neon test branches are copies of production. Review their retention and access; remove unneeded copies with authorization. Future tests should use generated data or schema-only branches where possible. |
| Infrastructure access | Verify MFA, named users, least-privilege roles and access reviews for GitHub, Vercel, Neon, Hostinger and Mono. Current application-level ownership tests do not establish infrastructure account security. |
| Secrets | Credentials supplied in conversation need owner-controlled rotation. Rotate through provider dashboards and the secret store, then verify the affected integration. Never commit them. |
| Abuse controls | API IP limits are process-local, not a shared global quota. Introduce platform-wide enforcement or a shared limiter before public scale. |
| Monitoring | Add sanitized error/availability alerts, incident ownership and delivery-failure monitoring. No 24/7 response or recovery-time SLA has been verified. |
| Identity and age | Email/phone verification and a verified age/parental-consent flow are absent. Do not release the specification's 16+ competitive or financial integrations without a reviewed eligibility design. |
| Retention | Define durations for sessions, consents, financial snapshots, support mail, infrastructure logs and backup/test copies. Implement expiry jobs, monitor them, and record how erasure is honoured after a restore. |
| Policies and assent | Public information pages are available. Versioned contractual acceptance, operator registration/address, the controller's legal identity and enforceable dispute/limitation terms still need legal confirmation. No blanket liability waiver is implemented. |
| Providers and transfers | Database hosting is in Germany; Vercel, Hostinger and Mono are also involved. Confirm DPAs, subprocessors and transfer mechanisms. Provider certifications alone do not make JOSEPH compliant. |

## Jurisdiction review

For Nigeria, confirm the lawful bases, a processing inventory, privacy contact/owner, rights-handling procedure, retention, DPIA requirements, DCPMI registration/audit obligations and cross-border safeguards under the NDPA and GAID. The [NDPC's 2026 explanatory journal](https://ndpc.gov.ng/wp-content/uploads/2026/02/NDPC-Journal-2026-1.pdf) describes the GAID's risk assessment, breach and transfer requirements. Record when an incident was discovered, assess reportability promptly and obtain qualified advice on the applicable notification deadline; the NDPC describes a 72-hour regulator notification requirement for reportable breaches. [Breach reporting portal](https://services.ndpc.gov.ng/breach/).

The [FCCPC's consumer-rights guidance](https://fccpc.gov.ng/consumers/consumer-rights-responsibilities/rights-responsibilities/) explains restrictions on waivers of business liability. Do not publish “not liable for customer data loss in any way”. Terms cannot remove non-excludable legal duties.

Global branding is compatible with staged country support, but is not a legal jurisdiction. EU GDPR applicability depends on territorial scope, including relevant offers to or monitoring of people in the EU; Article 82 addresses compensation for unlawful processing. See the [official GDPR text](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/). Assess UK GDPR and its [international-transfer rules](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/a-guide-to-international-transfers/) separately. California's rules depend on statutory applicability; consult the [California Attorney General](https://oag.ca.gov/privacy/ccpa). Other African and global markets require their own scope assessment. No universal compliance certification is claimed.

## Incident and rights request procedure

1. Route requests to support@josephai.online and assign an owner. Record request/incident time and scope without copying passwords, recovery tokens or unnecessary financial details.
2. For a security incident, preserve relevant access evidence, contain access, rotate affected credentials and assess affected records. Notify management and privacy counsel promptly; do not wait for a complete investigation before assessing deadlines.
3. Verify a rights request proportionately. Use the account's export/correction/erasure controls where appropriate, and assess separate provider logs, support messages and recovery/test copies.
4. Document the action, any lawful retention exception and the response. A restoration must not silently reintroduce records previously erased; reconcile deletion obligations before restoring service.
5. Test recovery in an isolated destination. Never overwrite production merely to prove a backup can be restored. Record actual recovery duration and data loss; do not promise targets that have not been demonstrated.

SR
