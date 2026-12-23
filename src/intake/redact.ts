/**
 * Removes details the LLM does not need before the text leaves our server. This catches common
 * patterns only: it can't recognise names, so the form also asks visitors to leave those out.
 */
const PATTERNS: [RegExp, string][] = [
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[email]"],
  [/\b(?:https?:\/\/|www\.)\S+/gi, "[link]"],
  // Keys and tokens: a known prefix, or 24+ characters mixing letters and digits without a hyphen,
  // so model ids such as claude-haiku-4-5-20251001 survive.
  [/\b(?:(?:sk|pk|rk|xox[a-z])[-_]|gh[a-z]_|AKIA)[-\w]{12,}/g, "[secret]"],
  [/\b(?=\w*\d)(?=\w*[A-Za-z])\w{24,}\b/g, "[secret]"],
  // Phone and card numbers: ten or more digits. Commas are left alone, so 10,000,000,000 survives.
  [/(?<![\w-])\+?\(?\d(?:[ ().-]{0,2}\d){9,}/g, "[number]"],
];

export const redact = (text: string) =>
  PATTERNS.reduce((result, [pattern, label]) => result.replace(pattern, label), text);
