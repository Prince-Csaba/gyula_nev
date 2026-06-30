'use client';

import Link from 'next/link';
import StoryBox from '../subcomps/StoryBox';
import PageNavigation from './PageNavigation';
import { useTranslations } from '../../hooks/useTranslations';

export default function Story({ data }) {
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav } = useTranslations(data);
  
  // Extract content using the helper function
  const title = getText('title') || 'Történet';
  const text = getText('text');
  const storytitle = getText('storytitle');
  const linktext = getText('linktext');
  const buttontext = getText('buttontext');
  const story = getText('story');
  
  return (
    <>
      {/* Title */}
      <h1 className="h1 text-sec">
        {title || 'Történet'}
      </h1>
      
      {/* Layered Content Indicator, can be removed */}
      {data.layered && (
        <div className="bg-blue-100 border border-blue-300 rounded-lg p-3 mb-6">
          <div className="text-blue-800 text-sm font-medium">
            🎯 Layered Content Detected: {data.layered}
          </div>
        </div>
      )}

      {/* Introduction Text */}
      {text && (
        <div className="mb-8">
          <p className="text-[1.2rem] md:text-[1.35rem] text-sec leading-relaxed font-semibold">
            {text}
          </p>
        </div>
      )}

      {/* Story Content */}
      {story && <StoryBox story={story} title={storytitle} />}

      {/* External Link */}
      {data.linkUrl && (
        <div className="bg-sec bg-opacity-10 p-6 rounded-xl mb-8 border border-sec border-opacity-30">
          <div className="text-center">
            <a
              href={data.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-6 py-3 bg-succ text-white rounded-xl hover:opacity-80 transition-all duration-200 text-lg font-semibold"
            >
                🔗 {typeof linktext === 'string' ? linktext : linktext?.[language] || (language === 'hu' ? 'Külső hivatkozás' : language === 'de' ? 'Externer Link' : 'External Link')}
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      )}

      {/* Continue Button */}
      <div className="text-center mb-8">
        <Link
          href={`/${language}/${collection}/${data.order + 1}`}
          className="inline-flex items-center px-8 py-4 bg-succ text-white rounded-xl hover:opacity-80 transition-all duration-200 text-xl font-bold shadow-lg"
        >
          {buttontext || nav.continue}
        </Link>
      </div>

      {/* Page Navigation */}
      <PageNavigation 
        data={data}
        language={language}
        collection={collection}
        showPrevious={false}  // Story component doesn't show previous button
        showHome={true}
      />
    </>
  );
}
