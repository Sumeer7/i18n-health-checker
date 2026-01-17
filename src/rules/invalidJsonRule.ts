import { Violation, ViolationType } from '../types';
import { LoadedLocale } from '../core/localeLoader';
import { readFileContent } from '../utils/fileUtils';

export class InvalidJsonRule {
  check(locales: Map<string, LoadedLocale>): Violation[] {
    const violations: Violation[] = [];
    
    for (const [locale, loadedLocale] of locales) {
      try {
        const content = readFileContent(loadedLocale.filePath);
        
        // Try to parse again to catch any JSON errors
        JSON.parse(content);
        
        // Additional validation: check for common issues
        if (content.trim() === '') {
          violations.push({
            type: ViolationType.INVALID_JSON,
            locale,
            message: `Locale file '${locale}' is empty`,
            file: loadedLocale.filePath
          });
        }
      } catch (error) {
        violations.push({
          type: ViolationType.INVALID_JSON,
          locale,
          message: `Invalid JSON in locale '${locale}': ${error instanceof Error ? error.message : String(error)}`,
          file: loadedLocale.filePath
        });
      }
    }
    
    return violations;
  }
}

