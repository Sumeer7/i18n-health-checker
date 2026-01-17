import { Violation, ViolationType } from '../types';
import { findFiles, readFileContent } from '../utils/fileUtils';
import { isLikelyHardcodedString } from '../utils/stringUtils';

export class HardcodedStringRule {
  async check(
    srcDir: string,
    include?: string[],
    exclude?: string[]
  ): Promise<Violation[]> {
    const violations: Violation[] = [];
    
    const extensions = include || ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'];
    const excludePatterns = exclude || [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/*.test.*',
      '**/*.spec.*',
      '**/*.d.ts'
    ];
    
    const files = await findFiles(srcDir, extensions, excludePatterns);
    
    for (const filePath of files) {
      try {
        const content = readFileContent(filePath);
        const fileViolations = this.findHardcodedStrings(content, filePath);
        violations.push(...fileViolations);
      } catch (error) {
        console.warn(`Warning: Could not read file ${filePath}: ${error}`);
      }
    }
    
    return violations;
  }
  
  private findHardcodedStrings(content: string, filePath: string): Violation[] {
    const violations: Violation[] = [];
    const lines = content.split('\n');
    
    // Patterns to find string literals
    const stringPatterns = [
      // Single quotes: 'text'
      /'([^']+)'/g,
      // Double quotes: "text"
      /"([^"]+)"/g,
      // Template literals: `text`
      /`([^`]+)`/g
    ];
    
    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      const line = lines[lineIndex];
      
      // Skip comments
      if (line.trim().startsWith('//') || line.trim().startsWith('*')) {
        continue;
      }
      
      // Skip import/export statements
      if (/^\s*(import|export)\s+/.test(line)) {
        continue;
      }
      
      for (const pattern of stringPatterns) {
        let match;
        while ((match = pattern.exec(line)) !== null) {
          const text = match[1];
          
          // Skip empty strings
          if (!text.trim()) continue;
          
          // Skip if it's clearly code (contains code patterns)
          if (this.isCodeString(text)) continue;
          
          // Check if it looks like a hardcoded user-facing string
          if (isLikelyHardcodedString(text)) {
            const column = match.index + 1;
            
            violations.push({
              type: ViolationType.HARDCODED_STRING,
              message: `Potential hard-coded string: "${text.substring(0, 50)}${text.length > 50 ? '...' : ''}"`,
              file: filePath,
              line: lineIndex + 1,
              column
            });
          }
        }
      }
    }
    
    return violations;
  }
  
  private isCodeString(text: string): boolean {
    // Common code patterns that shouldn't be flagged
    const codePatterns = [
      /^[a-z][a-zA-Z0-9_]*$/, // Variable names
      /^[A-Z][a-zA-Z0-9_]*$/, // Class/Type names
      /^\/\//, // Comments
      /^\/\*/, // Block comments
      /^https?:\/\//, // URLs
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, // Emails
      /^\d+$/, // Numbers
      /^[{}();=]+$/, // Code symbols
      /^(true|false|null|undefined)$/, // Literals
      /^[a-z]+-[a-z]+$/, // CSS classes or IDs
      /^#[0-9a-fA-F]{3,6}$/, // Hex colors
    ];
    
    return codePatterns.some(pattern => pattern.test(text));
  }
}

