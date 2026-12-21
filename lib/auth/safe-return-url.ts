/** Only permit a same-site path as a post-authentication destination. */
export function safeInternalReturnPath(
  supplied: string | null | undefined,
  fallback = "/",
): string {
  if (typeof supplied !== "string") return fallback;
  const candidate = supplied.trim();
  if (
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(candidate) ||
    /%(?:2f|5c|0a|0d)/i.test(candidate)
  ) {
    return fallback;
  }

  try {
    const base = "https://internal.invalid";
    const destination = new URL(candidate, base);
    if (destination.origin !== base) return fallback;
    return destination.pathname + destination.search + destination.hash;
  } catch {
    return fallback;
  }
}
