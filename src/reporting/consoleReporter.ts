import chalk from 'chalk';
import { ScanResult, Violation, ViolationType } from '../types';

export class ConsoleReporter {
  report(result: ScanResult): void {
    console.log('\n' + chalk.bold.cyan('═'.repeat(60)));
    console.log(chalk.bold.cyan('  i18n Health Check Report'));
    console.log(chalk.bold.cyan('═'.repeat(60)) + '\n');
    
    // Summary
    this.printSummary(result);
    
    // Violations by type
    if (result.violations.length > 0) {
      console.log('\n' + chalk.bold('Violations:'));
      console.log('─'.repeat(60));
      
      this.groupViolationsByType(result.violations).forEach((group, type) => {
        if (group.length > 0) {
          this.printViolationGroup(type, group);
        }
      });
    } else {
      console.log(chalk.green('\n✅ No violations found! All translations look healthy.\n'));
    }
  }
  
  private printSummary(result: ScanResult): void {
    console.log(chalk.bold('Summary:'));
    console.log('─'.repeat(60));
    console.log(`  Total violations: ${chalk.bold(result.summary.totalViolations.toString())}`);
    console.log(`  Total keys: ${result.summary.totalKeys}`);
    console.log(`  Locales checked: ${result.summary.locales.join(', ')}`);
    console.log('');
    
    if (result.summary.totalViolations > 0) {
      console.log(chalk.bold('Violations by type:'));
      Object.entries(result.summary.byType).forEach(([type, count]) => {
        if (count > 0) {
          const color = count > 10 ? chalk.red : count > 5 ? chalk.yellow : chalk.gray;
          console.log(`  ${this.formatViolationType(type as ViolationType)}: ${color(count.toString())}`);
        }
      });
    }
  }
  
  private printViolationGroup(type: ViolationType, violations: Violation[]): void {
    console.log('\n' + chalk.bold.underline(this.formatViolationType(type)) + ` (${violations.length})`);
    
    violations.slice(0, 20).forEach((violation, index) => {
      console.log(`  ${chalk.gray((index + 1).toString().padStart(3))}. ${this.formatViolation(violation)}`);
    });
    
    if (violations.length > 20) {
      console.log(chalk.gray(`  ... and ${violations.length - 20} more`));
    }
  }
  
  private formatViolation(violation: Violation): string {
    const parts: string[] = [];
    
    if (violation.key) {
      parts.push(chalk.cyan(`[${violation.key}]`));
    }
    
    if (violation.locale) {
      parts.push(chalk.magenta(`(${violation.locale})`));
    }
    
    parts.push(violation.message);
    
    if (violation.file) {
      const filePath = violation.file.split('/').slice(-2).join('/');
      parts.push(chalk.gray(`at ${filePath}`));
    }
    
    if (violation.line) {
      parts.push(chalk.gray(`line ${violation.line}`));
    }
    
    return parts.join(' ');
  }
  
  private formatViolationType(type: ViolationType): string {
    const labels: Record<ViolationType, string> = {
      [ViolationType.MISSING_KEY]: 'Missing Keys',
      [ViolationType.UNUSED_KEY]: 'Unused Keys',
      [ViolationType.INVALID_JSON]: 'Invalid JSON',
      [ViolationType.INCONSISTENT_PLACEHOLDER]: 'Inconsistent Placeholders',
      [ViolationType.HARDCODED_STRING]: 'Hard-coded Strings',
      [ViolationType.MALFORMED_KEY]: 'Malformed Keys'
    };
    
    return labels[type] || type;
  }
  
  private groupViolationsByType(violations: Violation[]): Map<ViolationType, Violation[]> {
    const groups = new Map<ViolationType, Violation[]>();
    
    for (const violation of violations) {
      if (!groups.has(violation.type)) {
        groups.set(violation.type, []);
      }
      groups.get(violation.type)!.push(violation);
    }
    
    return groups;
  }
}

