import { Violation, ViolationType } from '../types';
import { getAllKeysFromObject } from '../utils/fileUtils';
import { LoadedLocale } from '../core/localeLoader';
import { findFiles, readFileContent } from '../utils/fileUtils';
import * as path from 'path';

export class UnusedKeysRule {
  async check(
    locales: Map<string, LoadedLocale>,
    srcDir: string,
    include?: string[],
    exclude?: string[]
  ): Promise<Violation[]> {
    const violations: Violation[] = [];
    
    // Collect all translation keys used in source code
    const usedKeys = await this.findUsedKeys(srcDir, include, exclude);
    
    // Check each locale for unused keys
    for (const [locale, loadedLocale] of locales) {
      const allKeys = getAllKeysFromObject(loadedLocale.data);
      
      for (const key of allKeys) {
        if (!usedKeys.has(key)) {
          violations.push({
            type: ViolationType.UNUSED_KEY,
            key,
            locale,
            message: `Unused translation key '${key}' in locale '${locale}'`,
            file: loadedLocale.filePath
          });
        }
      }
    }
    
    return violations;
  }
  
  private async findUsedKeys(
    srcDir: string,
    include?: string[],
    exclude?: string[]
  ): Promise<Set<string>> {
    const usedKeys = new Set<string>();
    
    // Common file extensions to scan
    const extensions = include || ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'];
    const excludePatterns = exclude || ['**/node_modules/**', '**/dist/**', '**/*.test.*', '**/*.spec.*'];
    
    const files = await findFiles(srcDir, extensions, excludePatterns);
    
    for (const filePath of files) {
      try {
        const content = readFileContent(filePath);
        const keys = this.extractKeysFromCode(content);
        keys.forEach(key => usedKeys.add(key));
      } catch (error) {
        // Skip files that can't be read
        console.warn(`Warning: Could not read file ${filePath}: ${error}`);
      }
    }
    
    return usedKeys;
  }
  
  private extractKeysFromCode(content: string): Set<string> {
    const keys = new Set<string>();
    
    // Pattern 1: t('common.button.save') or t("common.button.save")
    const tFunctionPattern = /[tT](?:ranslate|\(|\[)\s*['"`]([a-zA-Z][a-zA-Z0-9_.]+)['"`]/g;
    let match;
    while ((match = tFunctionPattern.exec(content)) !== null) {
      keys.add(match[1]);
    }
    
    // Pattern 2: i18n.t('key') or i18next.t('key')
    const i18nPattern = /i18n(?:ext)?\.t\s*\(\s*['"`]([a-zA-Z][a-zA-Z0-9_.]+)['"`]/g;
    while ((match = i18nPattern.exec(content)) !== null) {
      keys.add(match[1]);
    }
    
    // Pattern 3: $t('key') (Vue.js pattern)
    const vuePattern = /\$t\s*\(\s*['"`]([a-zA-Z][a-zA-Z0-9_.]+)['"`]/g;
    while ((match = vuePattern.exec(content)) !== null) {
      keys.add(match[1]);
    }
    
    // Pattern 4: Translation key as string literal in code (e.g., "common.button.save")
    // This is more aggressive and might have false positives
    const keyLikePattern = /['"`]([a-zA-Z][a-zA-Z0-9_]*\.[a-zA-Z][a-zA-Z0-9_.]+)['"`]/g;
    while ((match = keyLikePattern.exec(content)) !== null) {
      const potentialKey = match[1];
      // Only add if it looks like a translation key (has at least 2 segments)
      if (potentialKey.split('.').length >= 2) {
        keys.add(potentialKey);
      }
    }
    
    return keys;
  }
}

