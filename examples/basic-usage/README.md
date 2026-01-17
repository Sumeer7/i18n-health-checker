# Basic Usage Example

This example demonstrates basic usage of `i18n-health-checker`.

## Running the example

```bash
# From the project root
cd examples/basic-usage

# Run the checker
npx i18n-health-checker scan \
  --src ./src \
  --locales ./locales \
  --default-locale en
```

## Expected violations

This example is intentionally set up to demonstrate violations:

1. **Missing key**: `common.button.delete` exists in `en.json` but not in `fr.json`
2. **Missing key**: `app.settings.title` exists in `en.json` but not in `fr.json`
3. **Inconsistent placeholder**: `common.message.goodbye` has `{name}` in `en.json` but not in `fr.json`
4. **Hard-coded string**: `'Click here to continue'` in `src/app.ts`

