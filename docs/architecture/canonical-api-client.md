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

This is a transport primitive, not an authentication implementation and not evidence that a production API is deployed. Do not pass browser-supplied tokens into it. The future BFF/session adapter must obtain any access token from a trusted server-side session store. Every API operation must still enforce authorization on the canonical backend.

## Integration sequence

1. Complete canonical identity/session integration and MFA.
2. Inventory real Website backend routes and publish OpenAPI 3.1.
3. Add typed operation wrappers only for verified OpenAPI operations.
4. Add contract tests against staging.
5. Configure \`KDA_API_BASE_URL\` as a deployment secret/configuration value.
6. Enable dashboard data only after the source, freshness, and authorization behavior are verified.
