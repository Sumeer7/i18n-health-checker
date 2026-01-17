# Quick Start Guide

## Installation

```bash
npm install -g i18n-health-checker
```

Or use with npx:

```bash
npx i18n-health-checker scan --src ./src --locales ./locales --default-locale en
```

## Basic Usage

1. **Prepare your locale files** in a directory structure like:
   ```
   locales/
     en.json
     fr.json
     es.json
   ```

2. **Run the scanner**:
   ```bash
   i18n-health-checker scan \
     --src ./src \
     --locales ./locales \
     --default-locale en
   ```

3. **Review the output** - violations will be shown in the console and saved to `./reports/i18n-report.json`

## Example Output

When violations are found, you'll see:
- Summary of total violations
- Breakdown by violation type
- Detailed list of each violation with file locations

The tool exits with:
- `0` if no violations found (CI-friendly)
- `1` if violations found (CI-friendly)

## Next Steps

- See [README.md](./README.md) for full documentation
- Check [examples/basic-usage](./examples/basic-usage) for a working example
- Configure options via `i18nchecker.config.json` or command-line flags

