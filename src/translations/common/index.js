import { navigation } from './navigation.js';
import { ui } from './ui.js';
import { epilogue } from './epilogue.js';

// Export all common translations
export const commonTranslations = {
  navigation,
  ui,
  epilogue
};

// Helper hook to get common translations for a specific language
export function useCommonTranslations(language = 'hu') {
  const getTranslations = (category) => {
    return commonTranslations[category][language] || commonTranslations[category].hu;
  };

  return {
    nav: getTranslations('navigation'),
    ui: getTranslations('ui'),
    epilogue: getTranslations('epilogue'),
    // Helper function to get specific translation
    t: (category, key) => {
      const categoryTranslations = getTranslations(category);
      return categoryTranslations[key] || key;
    }
  };
}