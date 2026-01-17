#!/usr/bin/env node

import { Command } from 'commander';
import { Scanner } from '../core/scanner';
import { ConsoleReporter } from '../reporting/consoleReporter';
import { JsonReporter } from '../reporting/jsonReporter';
import { Config } from '../types';
import * as path from 'path';
import * as fs from 'fs';

const program = new Command();

program
  .name('i18n-health-checker')
  .description('A CLI tool for validating i18n translation files')
  .version('1.0.0');

program
  .command('scan')
  .description('Scan for i18n issues')
  .option('--src <path>', 'Source code directory to scan', './src')
  .option('--locales <path>', 'Locales directory', './locales')
  .option('--default-locale <locale>', 'Default locale code', 'en')
  .option('--include <patterns...>', 'File patterns to include', ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'])
  .option('--exclude <patterns...>', 'File patterns to exclude', ['**/node_modules/**', '**/dist/**', '**/*.test.*'])
  .option('--format <format>', 'Output format: console, json, or both', 'both')
  .option('--output <path>', 'Output path for JSON report', './reports/i18n-report.json')
  .option('--config <path>', 'Path to config file', 'i18nchecker.config.json')
  .action(async (options) => {
    try {
      // Load config file if it exists
      let config: Config = {
        src: options.src,
        locales: options.locales,
        defaultLocale: options.defaultLocale,
        include: options.include,
        exclude: options.exclude,
        format: options.format as 'console' | 'json' | 'both'
      };
      
      const configPath = path.resolve(options.config);
      if (fs.existsSync(configPath)) {
        const configFile = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        config = { ...config, ...configFile };
      }
      
      // Resolve paths
      config.src = path.resolve(config.src);
      config.locales = path.resolve(config.locales);
      
      // Run scan
      const scanner = new Scanner();
      const result = await scanner.scan(config);
      
      // Report results
      if (config.format === 'console' || config.format === 'both') {
        const consoleReporter = new ConsoleReporter();
        consoleReporter.report(result);
      }
      
      if (config.format === 'json' || config.format === 'both') {
        const jsonReporter = new JsonReporter();
        await jsonReporter.saveReport(result, path.resolve(options.output));
      }
      
      // Exit with appropriate code
      process.exit(result.violations.length > 0 ? 1 : 0);
    } catch (error) {
      console.error('Error:', error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

program.parse(process.argv);

