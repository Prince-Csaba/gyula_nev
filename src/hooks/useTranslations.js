'use client';

import { useParams } from 'next/navigation';
import { useTranslatedContent } from '../contexts/LanguageContext';
import { useCommonTranslations } from '../translations/common';

export function useTranslations(data) {
  const params = useParams();
  const language = params?.language || 'hu';
  
  // Detect which story collection we're in based on URL
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  let collection = 'corvinus'; // default
  
  if (pathname.includes('/areopolis/')) {
    collection = 'areopolis';
  } else if (pathname.includes('/patara_oszman/')) {
    collection = 'patara_oszman';
  } else if (pathname.includes('/patara_magyar/')) {
    collection = 'patara_magyar';
  } else if (pathname.includes('/patara')) {
    collection = 'patara';
  }
  
  // Get translated content and common translations
  const translatedContent = useTranslatedContent(data, language);
  const { nav, ui } = useCommonTranslations(language);
  
  // Helper function for safe string extraction with fallback chain
  const getText = (field) => {
    const content = translatedContent[field];
    if (typeof content === 'string') {
      return content;
    }
    if (typeof content === 'object' && content?.[language]) {
      return content[language];
    }
    // Final fallback to original data
    return data[field] || '';
  };
  
  return {
    language,
    collection,
    translatedContent,
    nav,
    ui,
    getText
  };
}