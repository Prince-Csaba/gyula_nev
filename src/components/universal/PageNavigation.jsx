'use client';

import Link from 'next/link';
import { useCommonTranslations } from '../../translations/common';

export default function PageNavigation({ 
  data, 
  language, 
  collection, 
  showPrevious = true,
  showHome = true,
  showNext = true,
  customButtons = []
}) {
  const { nav } = useCommonTranslations(language);
  
  // Helper function to get the correct home URL
  const getHomeUrl = () => {
    // For patara stories, go to the localized story selection page.
    if (collection && (collection.includes('patara') || collection === 'patara_oszman' || collection === 'patara_magyar')) {
      return `/${language}/kaland`;
    }
    return `/${language}`;
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-between items-center text-center">
      {/* Page Info */}
      <div className="text-sec">
        <span className="text-sm">{nav.page} {data.order}</span>
      </div>

      {/* Navigation buttons */}
      <div className="flex gap-4">
        {showPrevious && data.order > 1 && (
          <Link
            href={`/${language}/${collection}/${data.order - 1}`}
            className="px-6 py-3 bg-sec text-white rounded-xl hover:bg-opacity-90 transition-all duration-200"
          >
            {nav.previous}
          </Link>
        )}
        
        {showHome && (
          <Link
            href={getHomeUrl()}
            className="px-6 py-3 button-pri text-white rounded-xl hover:bg-opacity-90 transition-all duration-200"
          >
            🏠 {nav.home}
          </Link>
        )}
        
        {/* Continue button */}
        {showNext && (
          <Link
            href={`/${language}/${collection}/${data.order + 1}`}
            className="px-6 py-3 bg-succ text-white rounded-xl hover:bg-opacity-90 transition-all duration-200"
          >
            {nav.next || 'Tovább →'}
          </Link>
        )}
        
        {/* Custom buttons (for special cases like Epilogue restart button) */}
        {customButtons.map((button, index) => (
          <div key={index}>{button}</div>
        ))}
      </div>
    </div>
  );
}