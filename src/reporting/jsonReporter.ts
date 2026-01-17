import * as fs from 'fs';
import * as path from 'path';
import { ScanResult } from '../types';
import { ensureDirectory } from '../utils/fileUtils';

export class JsonReporter {
  async saveReport(result: ScanResult, outputPath: string): Promise<void> {
    const outputDir = path.dirname(outputPath);
    ensureDirectory(outputDir);
    
    const report = {
      timestamp: new Date().toISOString(),
      summary: result.summary,
      violations: result.violations.map(v => ({
        type: v.type,
        key: v.key,
        locale: v.locale,
        message: v.message,
        file: v.file,
        line: v.line,
        column: v.column
      }))
    };
    
    fs.writeFileSync(outputPath, JSON.stringify(report, null, 2), 'utf-8');
    console.log(`\n📄 Report saved to: ${outputPath}`);
  }
}

