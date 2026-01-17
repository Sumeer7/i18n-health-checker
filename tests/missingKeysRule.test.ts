import { MissingKeysRule } from '../src/rules/missingKeysRule';
import { LoadedLocale } from '../src/core/localeLoader';
import { ViolationType } from '../src/types';

describe('MissingKeysRule', () => {
  it('should detect missing keys in locales', () => {
    const rule = new MissingKeysRule();
    
    const defaultLocale: LoadedLocale = {
      locale: 'en',
      data: {
        common: {
          button: {
            save: 'Save',
            cancel: 'Cancel'
          },
          message: 'Hello'
        }
      },
      filePath: '/locales/en.json'
    };
    
    const otherLocales = new Map<string, LoadedLocale>();
    otherLocales.set('fr', {
      locale: 'fr',
      data: {
        common: {
          button: {
            save: 'Enregistrer'
            // Missing 'cancel' and 'message'
          }
        }
      },
      filePath: '/locales/fr.json'
    });
    
    const violations = rule.check(defaultLocale, otherLocales);
    
    expect(violations.length).toBe(2);
    expect(violations[0].type).toBe(ViolationType.MISSING_KEY);
    expect(violations[0].key).toBe('common.button.cancel');
    expect(violations[0].locale).toBe('fr');
    expect(violations[1].key).toBe('common.message');
  });
  
  it('should not report violations when all keys are present', () => {
    const rule = new MissingKeysRule();
    
    const defaultLocale: LoadedLocale = {
      locale: 'en',
      data: {
        common: {
          button: {
            save: 'Save'
          }
        }
      },
      filePath: '/locales/en.json'
    };
    
    const otherLocales = new Map<string, LoadedLocale>();
    otherLocales.set('fr', {
      locale: 'fr',
      data: {
        common: {
          button: {
            save: 'Enregistrer'
          }
        }
      },
      filePath: '/locales/fr.json'
    });
    
    const violations = rule.check(defaultLocale, otherLocales);
    
    expect(violations.length).toBe(0);
  });
});

