/** Monogram initials: first and last word, ignoring the "Dr." title. */
export const getAvatar = (name?: string | null): string => {
  if (!name) return "";
  const words = name.replace(/^Dr\.\s*/i, "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "";
  const first = words[0][0] ?? "";
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
};

/** Six muted tints picked by a stable hash of the name: [background, ink]. */
const TINTS: [string, string][] = [
  ["#dce8e5", "#134e4a"],
  ["#e3eef0", "#1f5560"],
  ["#f1e3d3", "#7a4a16"],
  ["#dde6f0", "#2f4e73"],
  ["#e8e4da", "#4a4436"],
  ["#e2e8d8", "#45602a"],
];

export const getAvatarTint = (name: string): [string, string] => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINTS[h % TINTS.length];
};

export const doctorName = (name: string): string => `Dr. ${name}`;
