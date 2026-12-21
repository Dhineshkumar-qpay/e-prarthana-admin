/**
 * Returns 2-character uppercase initials derived from a display name.
 */
export function getInitials(text, fallback = 'EP') {
  const parts = (text || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
