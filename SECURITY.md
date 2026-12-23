# SECURITY.md — Online Teacher Finder UG

## Reporting a vulnerability
**security@teacherfinder.ug** · PGP key available on request. We acknowledge within 4 hours (business days), triage within 24h, and credit reporters in release notes. Please do not publicly disclose before remediation.

## Threat model summary
| Asset | Threat | Control |
|---|---|---|
| Educator contacts (PII) | Scraping / unauthorised harvest | Hidden until paid `contact_unlocks` row exists; deny-by-default RLS; scheduling-only messaging with regex blocking of emails/phones/URLs; per-account unlock rate limits; audit on every unlock |
| Recordings | Interception / over-retention | Private storage, signed URLs (1h TTL), access-logged, 180-day lifecycle purge, consent enforced before join |
| Accounts | Credential stuffing | Argon2id hashing, HIBP breach screening at signup/change, 5-attempt → 60s lockout, OTP every login, CAPTCHA on repeated failures |
| Sessions | Token theft / replay | 15-min access JWT + rotating 30-day refresh tokens; **reuse detection** revokes the whole token family; logout-all-devices |
| Payments | Webhook forgery | HMAC-SHA256 webhook hash verification, idempotency keys on charge endpoint, server-side amount validation against fee_settings |
| Admin portal | Account takeover | Hidden route, password + TOTP, optional IP allowlist, 10-minute idle lockout, every action mirrored to `audit_logs` |
| Platform | Data protection | DPPA 2019: export/delete rights, retention schedule, consent ledger, DPO contact — dataprivacy@teacherfinder.ug |

## Headers & transport (edge config)
```
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' fonts.googleapis.com; font-src fonts.gstatic.com
X-Content-Type-Options: nosniff · X-Frame-Options: DENY · Referrer-Policy: strict-origin-when-cross-origin
```

## Data residency & retention
EU/South-African primary storage with encryption at rest (AES-256). Recordings purged at 180 days. Audit logs 5 years. Financial records 7 years (URA). Verification documents: account lifetime + 2 years.

## Secret handling
All secrets live in environment variables (see `.env.example`). Service-role keys never ship to the client bundle. Secret scanning (gitleaks) runs in CI on every PR. Rotate: refresh tokens 30d · webhook hashes per deploy · admin TOTP quarterly.

## Compliance
Uganda **Data Protection and Privacy Act, 2019** · PDPO registration PDPO/2023/0457 · Flutterwave PCI-DSS L1 · UNEB educator licensing verification workflow · MOES compliance for school hiring records.

> Security reduces risk; it never guarantees immunity. Penetration test before launch — and after every major release.
