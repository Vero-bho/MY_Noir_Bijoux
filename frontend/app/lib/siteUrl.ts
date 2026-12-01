/**
 * Build the canonical origin from the incoming Host and reverse-proxy protocol.
 * The deployment Nginx forwards X-Forwarded-Proto, so no extra .env value is needed.
 */
export function getPublicOrigin(request: Request): string {
  const requestUrl = new URL(request.url);
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim()
    .toLowerCase();
  const protocol = forwardedProto === "https" || forwardedProto === "http"
    ? `${forwardedProto}:`
    : requestUrl.protocol;

  return new URL(`${protocol}//${requestUrl.host}`).origin;
}
