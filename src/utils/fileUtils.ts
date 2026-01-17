import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';

export async function findFiles(
  directory: string,
  pattern: string | string[],
  exclude?: string[]
): Promise<string[]> {
  const patterns = Array.isArray(pattern) ? pattern : [pattern];
  const allFiles: string[] = [];
  
  for (const pat of patterns) {
    const files = await glob(pat, {
      cwd: directory,
      absolute: true,
      ignore: exclude || ['**/node_modules/**', '**/dist/**', '**/build/**']
    });
    allFiles.push(...files);
  }
  
  // Remove duplicates
  return Array.from(new Set(allFiles));
}

export function readJsonFile(filePath: string): any {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    throw new Error(`Failed to read JSON file ${filePath}: ${error}`);
  }
}

export function fileExists(filePath: string): boolean {
  return fs.existsSync(filePath);
}

export function ensureDirectory(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

export function getFileExtension(filePath: string): string {
  return path.extname(filePath).toLowerCase();
}

export function isJsonFile(filePath: string): boolean {
  return getFileExtension(filePath) === '.json';
}

export function readFileContent(filePath: string): string {
  return fs.readFileSync(filePath, 'utf-8');
}

export function getAllKeysFromObject(obj: any, prefix = ''): string[] {
  const keys: string[] = [];
  
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      
      if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
        keys.push(...getAllKeysFromObject(obj[key], fullKey));
      } else {
        keys.push(fullKey);
      }
    }
  }
  
  return keys;
}

export function getNestedValue(obj: any, keyPath: string): any {
  const keys = keyPath.split('.');
  let value = obj;
  
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return undefined;
    }
  }
  
  return value;
}

