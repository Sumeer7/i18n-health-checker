import { Violation, ScanResult, ViolationType, Config } from '../types';
import { LocaleLoader, LoadedLocale } from './localeLoader';
import {
  MissingKeysRule,
  UnusedKeysRule,
  InvalidJsonRule,
  PlaceholderRule,
  HardcodedStringRule
} from '../rules';
import { getAllKeysFromObject } from '../utils/fileUtils';

export class Scanner {
  private localeLoader: LocaleLoader;
  
  constructor() {
    this.localeLoader = new LocaleLoader();
  }
  
  async scan(config: Config): Promise<ScanResult> {
    const violations: Violation[] = [];
    
    // Load locales
    const locales = await this.localeLoader.loadLocales(
      config.locales,
      config.defaultLocale
    );
    
    const defaultLocale = locales.get(config.defaultLocale);
    if (!defaultLocale) {
      throw new Error(`Default locale '${config.defaultLocale}' not found`);
    }
    
    // Run validation rules
    const missingKeysRule = new MissingKeysRule();
    violations.push(...missingKeysRule.check(defaultLocale, locales));
    
    const invalidJsonRule = new InvalidJsonRule();
    violations.push(...invalidJsonRule.check(locales));
    
    const placeholderRule = new PlaceholderRule();
    violations.push(...placeholderRule.check(defaultLocale, locales));
    
    // Check for unused keys (requires source code scanning)
    if (config.src) {
      const unusedKeysRule = new UnusedKeysRule();
      violations.push(...await unusedKeysRule.check(locales, config.src, config.include, config.exclude));
    }
    
    // Check for hardcoded strings (requires source code scanning)
    if (config.src) {
      const hardcodedStringRule = new HardcodedStringRule();
      violations.push(...await hardcodedStringRule.check(config.src, config.include, config.exclude));
    }
    
    // Build summary
    const summary = this.buildSummary(violations, locales);
    
    return {
      violations,
      summary
    };
  }
  
  private buildSummary(
    violations: Violation[],
    locales: Map<string, LoadedLocale>
  ): ScanResult['summary'] {
    const byType: Record<ViolationType, number> = {
      [ViolationType.MISSING_KEY]: 0,
      [ViolationType.UNUSED_KEY]: 0,
      [ViolationType.INVALID_JSON]: 0,
      [ViolationType.INCONSISTENT_PLACEHOLDER]: 0,
      [ViolationType.HARDCODED_STRING]: 0,
      [ViolationType.MALFORMED_KEY]: 0
    };
    
    for (const violation of violations) {
      byType[violation.type]++;
    }
    
    // Count total keys from default locale
    const defaultLocale = Array.from(locales.values())[0];
    const totalKeys = defaultLocale
      ? getAllKeysFromObject(defaultLocale.data).length
      : 0;
    
    return {
      totalViolations: violations.length,
      byType,
      locales: Array.from(locales.keys()),
      totalKeys
    };
  }
}

