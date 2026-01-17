import { Violation, ViolationType } from '../types';
import { getAllKeysFromObject, getNestedValue } from '../utils/fileUtils';
import { extractPlaceholders, normalizePlaceholder } from '../utils/stringUtils';
import { LoadedLocale } from '../core/localeLoader';

export class PlaceholderRule {
  check(
    defaultLocale: LoadedLocale,
    otherLocales: Map<string, LoadedLocale>
  ): Violation[] {
    const violations: Violation[] = [];
    const defaultKeys = getAllKeysFromObject(defaultLocale.data);
    
    // Build placeholder map for default locale
    const defaultPlaceholders = new Map<string, Set<string>>();
    for (const key of defaultKeys) {
      const value = getNestedValue(defaultLocale.data, key);
      if (typeof value === 'string') {
        defaultPlaceholders.set(key, extractPlaceholders(value));
      }
    }
    
    // Check each locale against default
    for (const [locale, loadedLocale] of otherLocales) {
      if (locale === defaultLocale.locale) continue;
      
      const localeKeys = getAllKeysFromObject(loadedLocale.data);
      
      for (const key of defaultKeys) {
        if (!localeKeys.includes(key)) continue; // Skip missing keys (handled by another rule)
        
        const defaultValue = getNestedValue(defaultLocale.data, key);
        const localeValue = getNestedValue(loadedLocale.data, key);
        
        if (typeof defaultValue === 'string' && typeof localeValue === 'string') {
          const defaultPlaceholdersSet = defaultPlaceholders.get(key) || new Set();
          const localePlaceholdersSet = extractPlaceholders(localeValue);
          
          // Normalize for comparison
          const normalizedDefault = new Set(
            Array.from(defaultPlaceholdersSet).map(normalizePlaceholder)
          );
          const normalizedLocale = new Set(
            Array.from(localePlaceholdersSet).map(normalizePlaceholder)
          );
          
          // Check for missing placeholders
          for (const placeholder of normalizedDefault) {
            if (!normalizedLocale.has(placeholder)) {
              violations.push({
                type: ViolationType.INCONSISTENT_PLACEHOLDER,
                key,
                locale,
                message: `Missing placeholder '${placeholder}' in key '${key}' for locale '${locale}'`,
                file: loadedLocale.filePath
              });
            }
          }
          
          // Check for extra placeholders (optional, but good to know)
          for (const placeholder of normalizedLocale) {
            if (!normalizedDefault.has(placeholder)) {
              violations.push({
                type: ViolationType.INCONSISTENT_PLACEHOLDER,
                key,
                locale,
                message: `Extra placeholder '${placeholder}' in key '${key}' for locale '${locale}' (not in default locale)`,
                file: loadedLocale.filePath
              });
            }
          }
        }
      }
    }
    
    return violations;
  }
}

