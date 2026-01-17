import { extractPlaceholders, looksLikeTranslationKey, isLikelyHardcodedString } from '../src/utils/stringUtils';

describe('stringUtils', () => {
  describe('extractPlaceholders', () => {
    it('should extract placeholders from curly braces', () => {
      const placeholders = extractPlaceholders('Hello {name}, welcome!');
      expect(placeholders.has('name')).toBe(true);
    });
    
    it('should extract multiple placeholders', () => {
      const placeholders = extractPlaceholders('Hello {firstName} {lastName}!');
      expect(placeholders.has('firstName')).toBe(true);
      expect(placeholders.has('lastName')).toBe(true);
    });
    
    it('should handle numeric placeholders', () => {
      const placeholders = extractPlaceholders('Item {0} of {1}');
      expect(placeholders.has('0')).toBe(true);
      expect(placeholders.has('1')).toBe(true);
    });
  });
  
  describe('looksLikeTranslationKey', () => {
    it('should identify translation keys', () => {
      expect(looksLikeTranslationKey('common.button.save')).toBe(true);
      expect(looksLikeTranslationKey('app.settings.user.name')).toBe(true);
    });
    
    it('should reject non-keys', () => {
      expect(looksLikeTranslationKey('Hello World')).toBe(false);
      expect(looksLikeTranslationKey('save')).toBe(false);
      expect(looksLikeTranslationKey('common')).toBe(false);
    });
  });
  
  describe('isLikelyHardcodedString', () => {
    it('should identify hardcoded strings', () => {
      expect(isLikelyHardcodedString('Save Changes')).toBe(true);
      expect(isLikelyHardcodedString('Welcome to our app')).toBe(true);
    });
    
    it('should reject translation keys', () => {
      expect(isLikelyHardcodedString('common.button.save')).toBe(false);
    });
    
    it('should reject code-like strings', () => {
      expect(isLikelyHardcodedString('https://example.com')).toBe(false);
      expect(isLikelyHardcodedString('user@example.com')).toBe(false);
      expect(isLikelyHardcodedString('123')).toBe(false);
    });
  });
});

