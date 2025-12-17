# ADR 004: Authentication - None (Open Access)

**Status:** Accepted
**Date:** 2024-12-17

## Context

We needed to decide on an authentication model for the markdown sharing application. The primary use cases are:
- Personal notes
- Team documentation
- Blog publishing

The deployment target is self-hosted (local network or private VPS).

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| **No Auth** | Simplest, fastest development | Anyone with access can read/write |
| **Simple Password** | Single barrier, easy to implement | Shared credential, no audit trail |
| **User Accounts** | Individual access, audit trail | Complex, needs password reset, etc. |
| **API Keys** | Good for programmatic access | Still needs management UI |
| **OAuth (GitHub/Google)** | No password management | External dependency, complex setup |

## Decision

We chose **No Authentication** because:

1. **Self-hosted context**: The application runs on user's own infrastructure
2. **Network-level security**: Access controlled by firewall/VPN
3. **Simplicity**: No login friction for personal/team use
4. **MVP approach**: Can add auth later if needed

## Consequences

### Positive
- Zero friction to create/edit documents
- No password management complexity
- Faster development and deployment
- Simple codebase

### Negative
- Anyone with network access can modify content
- No audit trail of who changed what
- Not suitable for public internet without additional protection

## Security Recommendations

For production deployment:

1. **Network level**: Deploy behind VPN or firewall
2. **Nginx basic auth**: Add simple password protection
   ```nginx
   auth_basic "Restricted";
   auth_basic_user_file /etc/nginx/.htpasswd;
   ```
3. **Cloudflare Access**: Zero-trust access for public deployments

## Future Considerations

If authentication is needed later:

1. **Simple approach**: Add middleware checking `Authorization` header
2. **Full approach**: Add `users` table, sessions, login UI
3. **Recommended**: Use Cloudflare Access or similar for minimal code changes
