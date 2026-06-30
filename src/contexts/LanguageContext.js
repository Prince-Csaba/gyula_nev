import { createContext, useContext, useState } from 'react';

// Language Context
export const LanguageContext = createContext({
  language: 'hu',
  setLanguage: () => {},
  availableLanguages: ['hu', 'en', 'de']
});

// Language Provider Component
export function LanguageProvider({ children, initialLanguage = 'hu' }) {
  const [language, setLanguage] = useState(initialLanguage);
  
  const availableLanguages = ['hu', 'en', 'de'];
  
  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      availableLanguages
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

// Hook to use language context
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

// Hook to get translated content from database (with map structure)
export function useTranslatedContent(data, language = 'hu') {
  const getTranslated = (fieldName) => {
    const field = data[fieldName];
    
    // Check if field is a map object with language keys
    if (field && typeof field === 'object' && !Array.isArray(field)) {
      // Try requested language first
      if (field[language]) return field[language];
      
      // Fallback to Hungarian
      if (field.hu) return field.hu;
      
      // If no hu key, try any available language as last resort
      const availableKeys = Object.keys(field);
      if (availableKeys.length > 0) return field[availableKeys[0]];
    }
    
    // Fallback to direct field value (for backwards compatibility)
    return field || '';
  };

  return {
    title: getTranslated('title'),
    text: getTranslated('text'),
    task: getTranslated('task'),
    buttontext: getTranslated('buttontext'),
    question: getTranslated('question'),
    questiontext: getTranslated('questiontext'),
    explanation: getTranslated('explanation'),
    successtext: getTranslated('successtext'),
    helptext: getTranslated('helptext'),
    storytitle: getTranslated('storytitle'),
    story: getTranslated('story'),
    answers: getTranslated('answers'),
    correctanswer: getTranslated('correctanswer'),
    difficultnav: getTranslated('difficultnav'),
    additionalstories: getTranslated('additionalstories'),
    // Add more fields as needed
  };
}