# i18n-health-checker

A powerful CLI tool for validating i18n translation files and detecting common internationalization issues in your codebase.

## What it does

`i18n-health-checker` helps you maintain healthy translation files by detecting:

- ✅ **Missing translation keys** - Keys present in the default locale but missing in other locales
- ✅ **Unused translation keys** - Keys defined in locale files but never used in source code
- ✅ **Invalid/malformed JSON** - Syntax errors and structural issues in locale files
- ✅ **Inconsistent placeholders** - Placeholder mismatches between locales (e.g., `{name}` in en but missing in fr)
- ✅ **Hard-coded strings** - User-facing strings that should be translated but are hard-coded in source code

## Why it exists

Maintaining translations across multiple languages is error-prone. Missing keys, unused translations, and placeholder inconsistencies can lead to broken user experiences. This tool automates the detection of these issues, making it easy to catch problems early in development and CI/CD pipelines.

## Installation

```bash
npm install -g i18n-health-checker
```

Or use with npx (no installation required):

```bash
npx i18n-health-checker scan --src ./src --locales ./locales --default-locale en
```

## Usage

### Basic usage

```bash
i18n-health-checker scan \
  --src ./src \
  --locales ./locales \
  --default-locale en
```

### With custom output format

```bash
# Console output only
i18n-health-checker scan --src ./src --locales ./locales --format console

# JSON output only
i18n-health-checker scan --src ./src --locales ./locales --format json

# Both (default)
i18n-health-checker scan --src ./src --locales ./locales --format both
```

### Using a config file

Create `i18nchecker.config.json`:

```json
{
  "src": "./src",
  "locales": "./locales",
  "defaultLocale": "en",
  "include": ["**/*.ts", "**/*.tsx"],
  "exclude": ["**/node_modules/**", "**/*.test.*"],
  "format": "both"
}
```

Then run:

```bash
i18n-health-checker scan --config i18nchecker.config.json
```

## Configuration Options

| Option | Description | Default |
|--------|-------------|---------|
| `--src` | Source code directory to scan | `./src` |
| `--locales` | Locales directory containing JSON files | `./locales` |
| `--default-locale` | Default locale code (e.g., 'en') | `en` |
| `--include` | File patterns to include | `['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx']` |
| `--exclude` | File patterns to exclude | `['**/node_modules/**', '**/dist/**', '**/*.test.*']` |
| `--format` | Output format: `console`, `json`, or `both` | `both` |
| `--output` | Output path for JSON report | `./reports/i18n-report.json` |
| `--config` | Path to config file | `i18nchecker.config.json` |

## Locale File Structure

The tool supports common locale file structures:

**Pattern 1: Flat structure**
```
locales/
  en.json
  fr.json
  es.json
```

**Pattern 2: Nested structure**
```
locales/
  en/
    index.json
  fr/
    index.json
```

## CI Usage

The tool exits with code `0` if no violations are found, and `1` if violations are detected. This makes it perfect for CI/CD pipelines:

```yaml
# GitHub Actions example
- name: Check i18n health
  run: |
    npx i18n-health-checker scan \
      --src ./src \
      --locales ./locales \
      --default-locale en \
      --format json
```

```yaml
# GitLab CI example
i18n-check:
  script:
    - npx i18n-health-checker scan --src ./src --locales ./locales
  allow_failure: false
```

## Sample Output

### Console Output

```
════════════════════════════════════════════════════════════
  i18n Health Check Report
════════════════════════════════════════════════════════════

Summary:
────────────────────────────────────────────────────────────
  Total violations: 5
  Total keys: 42
  Locales checked: en, fr, es

Violations by type:
  Missing Keys: 3
  Inconsistent Placeholders: 2

Missing Keys (3)
────────────────────────────────────────────────────────────
    1. [common.button.delete] (fr) Missing translation key 'common.button.delete' in locale 'fr' at locales/fr.json
    2. [common.message.welcome] (es) Missing translation key 'common.message.welcome' in locale 'es' at locales/es.json
    3. [app.settings.title] (fr) Missing translation key 'app.settings.title' in locale 'fr' at locales/fr.json

Inconsistent Placeholders (2)
────────────────────────────────────────────────────────────
    1. [greeting] (fr) Missing placeholder 'name' in key 'greeting' for locale 'fr' at locales/fr.json
    2. [message] (es) Extra placeholder 'user' in key 'message' for locale 'es' (not in default locale) at locales/es.json
```

### JSON Output

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "summary": {
    "totalViolations": 5,
    "byType": {
      "missing_key": 3,
      "unused_key": 0,
      "invalid_json": 0,
      "inconsistent_placeholder": 2,
      "hardcoded_string": 0,
      "malformed_key": 0
    },
    "locales": ["en", "fr", "es"],
    "totalKeys": 42
  },
  "violations": [
    {
      "type": "missing_key",
      "key": "common.button.delete",
      "locale": "fr",
      "message": "Missing translation key 'common.button.delete' in locale 'fr'",
      "file": "/path/to/locales/fr.json"
    }
  ]
}
```

## Development

### Building

```bash
npm run build
```

### Testing

```bash
npm test
```

### Running locally

```bash
npm run dev scan --src ./src --locales ./locales
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

