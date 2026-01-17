import { Violation, ViolationType, LocaleData } from '../types';
import { getAllKeysFromObject, getNestedValue } from '../utils/fileUtils';
import { LoadedLocale } from '../core/localeLoader';

export class MissingKeysRule {
  check(
    defaultLocale: LoadedLocale,
    otherLocales: Map<string, LoadedLocale>
  ): Violation[] {
    const violations: Violation[] = [];
    const defaultKeys = new Set(getAllKeysFromObject(defaultLocale.data));
    
    for (const [locale, loadedLocale] of otherLocales) {
      if (locale === defaultLocale.locale) continue;
      
      const localeKeys = new Set(getAllKeysFromObject(loadedLocale.data));
      
      for (const key of defaultKeys) {
        if (!localeKeys.has(key)) {
          violations.push({
            type: ViolationType.MISSING_KEY,
            key,
            locale,
            message: `Missing translation key '${key}' in locale '${locale}'`,
            file: loadedLocale.filePath
          });
        }
      }
    }
    
    return violations;
  }
}

