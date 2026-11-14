export const CONFIRM_RE = /\[CONFIRM([^\]]*)\]/g;

/**
 * CONFIRM markers render as a yellow chip until production + indexable,
 * then they are stripped so nothing unconfirmed can ship.
 */
export function showConfirms(): boolean {
  return !(
    process.env.NODE_ENV === "production" && process.env.SITE_INDEXABLE === "true"
  );
}
