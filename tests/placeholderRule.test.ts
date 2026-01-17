import { PlaceholderRule } from '../src/rules/placeholderRule';
import { LoadedLocale } from '../src/core/localeLoader';
import { ViolationType } from '../src/types';

describe('PlaceholderRule', () => {
  it('should detect missing placeholders', () => {
    const rule = new PlaceholderRule();
    
    const defaultLocale: LoadedLocale = {
      locale: 'en',
      data: {
        greeting: 'Hello {name}, welcome!'
      },
      filePath: '/locales/en.json'
    };
    
    const otherLocales = new Map<string, LoadedLocale>();
    otherLocales.set('fr', {
      locale: 'fr',
      data: {
        greeting: 'Bonjour, bienvenue!' // Missing {name}
      },
      filePath: '/locales/fr.json'
    });
    
    const violations = rule.check(defaultLocale, otherLocales);
    
    expect(violations.length).toBeGreaterThan(0);
    expect(violations[0].type).toBe(ViolationType.INCONSISTENT_PLACEHOLDER);
    expect(violations[0].key).toBe('greeting');
    expect(violations[0].locale).toBe('fr');
  });
  
  it('should not report violations when placeholders match', () => {
    const rule = new PlaceholderRule();
    
    const defaultLocale: LoadedLocale = {
      locale: 'en',
      data: {
        greeting: 'Hello {name}, welcome!'
      },
      filePath: '/locales/en.json'
    };
    
    const otherLocales = new Map<string, LoadedLocale>();
    otherLocales.set('fr', {
      locale: 'fr',
      data: {
        greeting: 'Bonjour {name}, bienvenue!'
      },
      filePath: '/locales/fr.json'
    });
    
    const violations = rule.check(defaultLocale, otherLocales);
    
    expect(violations.length).toBe(0);
  });
});

