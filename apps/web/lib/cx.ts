/**
 * Tiny class-name joiner usable from server components (the `cn` exported by
 * @platform/ui lives in a 'use client' module, so it is not callable there).
 */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
