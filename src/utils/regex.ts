/** Escapes text so it can be used literally inside a RegExp. */
export const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whole label, case-insensitive, ignoring surrounding spaces: "Schedule" matches " schedule ". */
export const exactLabel = (label: string): RegExp =>
  new RegExp(`^\\s*${escapeRegExp(label)}\\s*$`, 'i');

/** Label at the start, case-insensitive. */
export const labelStartsWith = (label: string): RegExp =>
  new RegExp(`^\\s*${escapeRegExp(label)}`, 'i');

/** Label anywhere, case-insensitive. */
export const labelContains = (label: string): RegExp => new RegExp(escapeRegExp(label), 'i');

/** Turns a regex string from JSON (e.g. headingPattern) into a case-insensitive RegExp. */
export const regexFrom = (pattern: string): RegExp => new RegExp(pattern, 'i');
