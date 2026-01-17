export interface LocaleData {
  [key: string]: string | LocaleData;
}

export interface Violation {
  type: ViolationType;
  key?: string;
  locale?: string;
  message: string;
  file?: string;
  line?: number;
  column?: number;
}

export enum ViolationType {
  MISSING_KEY = 'missing_key',
  UNUSED_KEY = 'unused_key',
  INVALID_JSON = 'invalid_json',
  INCONSISTENT_PLACEHOLDER = 'inconsistent_placeholder',
  HARDCODED_STRING = 'hardcoded_string',
  MALFORMED_KEY = 'malformed_key'
}

export interface ScanResult {
  violations: Violation[];
  summary: {
    totalViolations: number;
    byType: Record<ViolationType, number>;
    locales: string[];
    totalKeys: number;
  };
}

export interface Config {
  src: string;
  locales: string;
  defaultLocale: string;
  include?: string[];
  exclude?: string[];
  format?: 'console' | 'json' | 'both';
  configFile?: string;
}

export interface PlaceholderInfo {
  placeholders: Set<string>;
  key: string;
  locale: string;
}

