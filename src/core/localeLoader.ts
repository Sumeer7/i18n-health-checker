import * as path from 'path';
import * as fs from 'fs';
import { LocaleData } from '../types';
import { findFiles, readJsonFile, fileExists } from '../utils/fileUtils';

export interface LoadedLocale {
  locale: string;
  data: LocaleData;
  filePath: string;
}

export class LocaleLoader {
  async loadLocales(localesDir: string, defaultLocale: string): Promise<Map<string, LoadedLocale>> {
    const locales = new Map<string, LoadedLocale>();
    
    if (!fileExists(localesDir)) {
      throw new Error(`Locales directory does not exist: ${localesDir}`);
    }
    
    // Try to find locale files
    // Pattern 1: locales/en.json, locales/fr.json, etc.
    const jsonFiles = await findFiles(localesDir, '**/*.json');
    
    if (jsonFiles.length === 0) {
      // Pattern 2: locales/en/index.json or locales/en.json
      const subdirs = fs.readdirSync(localesDir, { withFileTypes: true });
      for (const entry of subdirs) {
        if (entry.isDirectory()) {
          const localeJsonPath = path.join(localesDir, entry.name, 'index.json');
          if (fileExists(localeJsonPath)) {
            jsonFiles.push(localeJsonPath);
          }
        }
      }
    }
    
    if (jsonFiles.length === 0) {
      throw new Error(`No locale JSON files found in ${localesDir}`);
    }
    
    for (const filePath of jsonFiles) {
      try {
        const data = readJsonFile(filePath);
        const locale = this.extractLocaleFromPath(filePath, localesDir);
        
        if (locale) {
          locales.set(locale, {
            locale,
            data,
            filePath
          });
        }
      } catch (error) {
        // Skip invalid JSON files - they'll be caught by the invalid JSON rule
        console.warn(`Warning: Failed to load locale file ${filePath}: ${error}`);
      }
    }
    
    if (!locales.has(defaultLocale)) {
      throw new Error(`Default locale '${defaultLocale}' not found in ${localesDir}`);
    }
    
    return locales;
  }
  
  private extractLocaleFromPath(filePath: string, baseDir: string): string | null {
    const relativePath = path.relative(baseDir, filePath);
    const parts = relativePath.split(path.sep);
    
    // Pattern: en.json -> en
    if (parts.length === 1 && parts[0].endsWith('.json')) {
      return parts[0].replace('.json', '');
    }
    
    // Pattern: en/index.json -> en
    if (parts.length === 2 && parts[1] === 'index.json') {
      return parts[0];
    }
    
    // Pattern: locales/en.json -> en
    const filename = path.basename(filePath, '.json');
    if (filename && filename.length <= 10) { // Reasonable locale code length
      return filename;
    }
    
    return null;
  }
}

