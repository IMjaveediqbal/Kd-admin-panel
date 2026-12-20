# Canonical API Client (Admin Panel)

The Admin Panel now has a server-only transport primitive at \`src/lib/server/canonical-api.ts\`.

## Guarantees

- Imports \`server-only\`; it must not be imported by Client Components or browser bundles.
- Requires \`KDA_API_BASE_URL\`; production requires HTTPS.
- Restricts requests to the versioned \`/api/v1/\` path space and rejects redirects.
- Sends JSON accept/content headers and a correlation ID.
- Supports a server-held bearer token supplied by a future session adapter; it never reads tokens from browser storage.
- Disables caching and applies a bounded request timeout.
- Converts transport and API failures into a typed error without exposing stack traces or response internals.

## Important boundary

This is a transport primitive, not evidence that a production API is deployed. The initial BFF now obtains the upstream opaque bearer token from an AES-256-GCM sealed HttpOnly cookie, decrypts it only in the Next.js server runtime, and passes it to this helper. Never pass browser-supplied tokens into it. Every API operation must still enforce authorization on the canonical backend.

## Integration sequence

1. Complete canonical identity/session integration and MFA.
2. Inventory real Website backend routes and publish OpenAPI 3.1.
3. Add typed operation wrappers only for verified OpenAPI operations.
4. Add contract tests against staging.
5. Configure \`KDA_API_BASE_URL\` as a deployment secret/configuration value.
6. Enable dashboard data only after the source, freshness, and authorization behavior are verified.
