# Security Policy

This policy covers the SimpleX Websocket Bridge StartOS package: the code in this repository and
how it configures and runs the bridge, including the bearer-token gate StartOS puts in front of its
WebSocket. The container image is built in
[simplex-websocket-bridge-docker](https://github.com/lundog/simplex-websocket-bridge-docker), which
has its own policy with the same contacts as below. A vulnerability in SimpleX Chat itself belongs
with the SimpleX Chat project; follow
[its security policy](https://github.com/simplex-chat/simplex-chat/blob/master/docs/SECURITY.md). A
vulnerability in StartOS belongs with that project; follow its own security policy.

## Reporting a vulnerability

Report privately, never in a public issue, pull request or discussion. Any of these reaches the
maintainer:

- GitHub: private vulnerability reporting on the maintainer's own repository,
  <https://github.com/lundog/simplex-websocket-bridge-startos/security/advisories/new>
- Email: security@lundog.com
  - OpenPGP: `89BF F0EA 0FBC CC24 DBF6 1562 E893 5512 E68D AA5A`, from
    <https://mail-api.proton.me/pks/lookup?op=get&search=security@lundog.com>
- Nostr: a direct message to `npub1lund0g20kk4jdvhe3eljfpj85tz3r4ksgxssap685reuxv3dt4gsfh76mv`.
  A private direct message (NIP-17) is preferred; an older NIP-04 message is read too.

Do not use the advisory form of the Start9-Community repository: a report filed there does not
reach the maintainer.

Include:

- The package version exactly as StartOS shows it, such as `7.1.5:0`.
- What an attacker gains, and what access they need to start: a place on the LAN without an API
  key, an API key from Create API Key, another service on the same StartOS server, or a SimpleX
  contact that can message the bridge's profile or send it a file.
- Steps to reproduce, ideally from a fresh install.
- Whether you want credit in the release notes, and the name to use.

## What to expect

- An acknowledgment within 72 hours.
- A fix released as a new version of the package, named in its release notes. Fixes are made to
  the latest released version only.
- Time to fix before anything is published: please do not disclose a report until the fix has been
  released.
