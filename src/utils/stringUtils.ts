/**
 * Extract placeholders from a translation string
 * Supports common patterns: {name}, {{name}}, %name%, ${name}, {0}, {1}
 */
export function extractPlaceholders(text: string): Set<string> {
  const placeholders = new Set<string>();
  
  // Pattern 1: {name}, {name:format}, {0}, {1}
  const curlyBracesPattern = /\{([^}]+)\}/g;
  let match;
  while ((match = curlyBracesPattern.exec(text)) !== null) {
    const placeholder = match[1].split(':')[0].trim(); // Remove format specifiers
    if (placeholder) {
      placeholders.add(placeholder);
    }
  }
  
  // Pattern 2: {{name}} (double braces)
  const doubleBracesPattern = /\{\{([^}]+)\}\}/g;
  while ((match = doubleBracesPattern.exec(text)) !== null) {
    placeholders.add(match[1].trim());
  }
  
  // Pattern 3: %name%
  const percentPattern = /%([^%]+)%/g;
  while ((match = percentPattern.exec(text)) !== null) {
    placeholders.add(match[1].trim());
  }
  
  // Pattern 4: ${name}
  const dollarPattern = /\$\{([^}]+)\}/g;
  while ((match = dollarPattern.exec(text)) !== null) {
    placeholders.add(match[1].trim());
  }
  
  return placeholders;
}

/**
 * Check if a string looks like a translation key (e.g., "common.button.save")
 */
export function looksLikeTranslationKey(text: string): boolean {
  // Pattern: at least two segments separated by dots, each segment is alphanumeric
  const keyPattern = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/;
  return keyPattern.test(text);
}

/**
 * Check if a string is likely a hard-coded user-facing string
 * (not a key, not a variable name, not a URL, etc.)
 */
export function isLikelyHardcodedString(text: string): boolean {
  // Too short to be meaningful
  if (text.length < 3) return false;
  
  // Looks like a translation key
  if (looksLikeTranslationKey(text)) return false;
  
  // Looks like a variable name or code
  if (/^[a-z][a-zA-Z0-9_]*$/.test(text) && text.length < 20) return false;
  
  // Contains code-like patterns
  if (/[{}();=]/.test(text)) return false;
  
  // Is a URL
  if (/^https?:\/\//.test(text) || /^www\./.test(text)) return false;
  
  // Is an email
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return false;
  
  // Is a number
  if (/^\d+$/.test(text)) return false;
  
  // Contains meaningful words (basic heuristic)
  const words = text.split(/\s+/).filter(w => w.length > 2);
  if (words.length === 0) return false;
  
  // Has at least one capital letter or is all lowercase with spaces
  const hasCapital = /[A-Z]/.test(text);
  const hasSpaces = /\s/.test(text);
  
  return hasCapital || (hasSpaces && words.length >= 2);
}

/**
 * Normalize placeholder names for comparison
 */
export function normalizePlaceholder(placeholder: string): string {
  return placeholder.trim().toLowerCase();
}

