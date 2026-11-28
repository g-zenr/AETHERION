# Security policy

AETHERION is a prototype browser game. Do not store real credentials, access tokens, paid currency, or private personal information in local save profiles.

## Reporting

If you discover a security issue, do not publish exploit details in a public issue. Use the repository's private vulnerability reporting option when enabled, or contact the repository owner privately.

## Engineering rules

- No `eval`, `new Function`, untrusted remote mods/scripts, suspicious package lifecycle hooks, or executable downloaded game content.
- Never embed deployment credentials in the frontend or assets.
- Validate imported saves and every future content pack against allowlisted schemas and resource limits.
- Browser localStorage is not tamper-proof; the game is not a secure multiplayer service.
- Dependency scan and tests are release gates; do not circumvent them.
- Generated artwork must have known rights and must not include protected third-party images copied from references.
- Never push secrets, even to private branches. Rotate and revoke immediately if exposure occurs.
