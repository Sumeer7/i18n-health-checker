// Example source file using translations
const t = (key: string) => key;

// Valid usage
const saveText = t('common.button.save');
const welcomeText = t('common.message.welcome');

// This would be detected as a hardcoded string
const hardcodedText = 'Click here to continue';

// This would be detected as missing translation key
const missingKey = t('common.button.delete');

