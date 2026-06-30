'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import StoryBox from '../subcomps/StoryBox';
import PageNavigation from './PageNavigation';
import ConsentPopup from './ConsentPopup';
import PataraNavbar from '../PataraNavbar';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { useTranslations } from '../../hooks/useTranslations';
import { useConsent } from '../../hooks/useConsent';

export default function Introduction({ data }) {
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav, ui } = useTranslations(data);
  
  // Consent management
  const {
    hasConsent,
    showConsentPopup,
    requestConsent,
    handleConsentGiven,
    handleConsentDeclined,
    setShowConsentPopup
  } = useConsent();
  
  // Handle navigation with consent check
  const handleNavigation = (targetUrl) => {
    const consentResult = requestConsent();
    if (consentResult === true) {
      // Has consent, navigate immediately
      window.location.href = targetUrl;
    } else if (consentResult === false) {
      // Need consent, popup will show
      // Store target URL for after consent
      sessionStorage.setItem('pendingNavigation', targetUrl);
    }
    // If consentResult is null (loading), do nothing
  };
  
  // Handle consent acceptance
  const onConsentAccept = async () => {
    await handleConsentGiven();
    const pendingUrl = sessionStorage.getItem('pendingNavigation');
    if (pendingUrl) {
      sessionStorage.removeItem('pendingNavigation');
      window.location.href = pendingUrl;
    }
  };
  
  // Extract content using the helper function
  const title = getText('title') || 'Bevezető';
  const text = getText('text');
  const buttontext = getText('buttontext');
  const explanation = getText('explanation');
  const storytitle = getText('storytitle');
  const startHint = language === 'hu'
    ? 'Javaslat: a Magyar játékot a Platánfánál, az oszmán játékot pedig a várkapu hídjánál, a két harcjármű közelében érdemes kezdeni.'
    : language === 'de'
      ? 'Empfehlung: Das ungarische Spiel beginnt am besten bei der Platane, das osmanische Spiel auf der Brücke am Burgtor, in der Nähe der beiden Kriegsfahrzeuge.'
      : 'Recommendation: start the Hungarian game at the Plane Tree, and the Ottoman game on the bridge at the castle gate, near the two military vehicles.';

  // Check if this is a patara story to show navbar
  const isPatara = collection && (collection.includes('patara') || collection === 'patara_oszman' || collection === 'patara_magyar');

  return (
    <>
      {/* Patara Navbar - only show for patara stories */}
      {isPatara && (
        <ThemeProvider story="patara">
          <PataraNavbar currentLanguage={language} />
        </ThemeProvider>
      )}
      
      <div className={`min-h-screen flex items-start justify-center p-4 ${isPatara ? '' : 'bg-pri'}`}>
        <div className="max-w-6xl w-full">
          <div className="px-4 py-8 md:p-12">
          
          {/* Title */}
          <h1 className="h1 text-sec">
            {title}
          </h1>
          
          {/* Layered Content Indicator */}
          {data.layered && (
            <div className="bg-blue-100 border border-blue-300 rounded-lg p-3 mb-6">
              <div className="text-blue-800 text-sm font-medium">
                🎯 Layered Content Detected: {data.layered}
              </div>
            </div>
          )}
          
          {/* Main Text */}
          {text && (
            <div className="mb-8">
              <p className="text-[1.2rem] md:text-[1.35rem] text-sec leading-relaxed font-semibold">
                {text}
              </p>
            </div>
          )}

          <div className="bg-sec bg-opacity-10 p-4 rounded-xl mb-6 border border-sec border-opacity-20">
            <p className="text-pri text-sm md:text-base font-medium">
              ℹ️ {startHint}
            </p>
          </div>

          {/* Image */}
          {data.image && (
            <div className="mb-8 text-center">
              <div className="relative inline-block max-w-full">
                <Image
                  src={`/images/${collection}/${data.image}`}
                  alt={title || 'Történelmi kép'}
                  width={600}
                  height={800}
                  className="rounded-xl shadow-lg object-cover max-w-full h-auto"
                  style={{ maxHeight: '600px' }}
                  onError={(e) => {
                    console.error('Image loading error:', e.target.src);
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            </div>
          )}

          {/* Story component - render if story field exists */}
          {data.story && (
            <div className="mb-8">
              <StoryBox 
                story={typeof data.story === 'string' ? data.story : data.story?.[language] || ''} 
                title={storytitle} 
              />
            </div>
          )}
          
          {/* Content */}
          {data.content && (
            <div className="prose prose-lg max-w-none mb-6 text-sec">
              <div dangerouslySetInnerHTML={{ __html: data.content }} />
            </div>
          )}

          {/* Question */}
          {data.questiontext && (
            <div className="text-center mb-6">
              <h2 className="text-2xl md:text-3xl font-semibold text-sec mb-4">
                {data.questiontext}
              </h2>
            </div>
          )}
          
          {/* Explanation */}
          {explanation && (
            <div className="bg-sec bg-opacity-10 p-4 rounded-xl mb-6 border border-sec border-opacity-20">
              <p className="text-pri text-sm md:text-base">
                ℹ️ {explanation}
              </p>
            </div>
          )}
          
          {/* Button or Action */}
          <div className="text-center mb-8">
            {data.buttonbool === "yes" ? (
              <div className="space-y-4">
                <p className="text-sec text-lg mb-4 font-semibold">
                  {nav.choose}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={() => handleNavigation(`/${language}/${collection}/${data.order + 1}`)}
                    className="px-8 py-4 bg-succ text-white rounded-xl hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm text-lg"
                  >
                    {nav.yes}
                  </button>
                  <button 
                    disabled
                    className="px-8 py-4 bg-sec bg-opacity-40 text-white text-opacity-60 rounded-xl cursor-not-allowed text-lg opacity-70"
                  >
                    {nav.no}
                  </button>
                </div>
                
                {/* History/Lesson button */}
                <div className="mt-6 text-center">
                  <Link
                    href={`/${language}/${collection}/lesson`}
                    className="inline-block px-8 py-4 bg-amber-700 text-white rounded-xl hover:bg-amber-800 transition-all duration-200 backdrop-blur-sm text-lg"
                  >
                    📚 {language === 'hu' ? 'Történelmi háttér' : language === 'de' ? 'Historischer Hintergrund' : 'Historical Background'}
                  </Link>
                </div>
                
                {/* Mock button for Eszter - TEMPORARY */}
                {/* <div className="mt-6 text-center">
                  <button
                    onClick={() => handleNavigation(`/${language}/${collection}/7`)}
                    className="px-8 py-4 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all duration-200 backdrop-blur-sm text-lg"
                  >
                    Eszter vagyok, mehet a játék ;)
                  </button>
                </div> */}
              </div>
            ) : (
              <button
                onClick={() => handleNavigation(`/${language}/${collection}/${data.order + 1}`)}
                className="px-8 py-4 bg-succ text-white rounded-xl hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm text-lg"
              >
                {buttontext || nav.continue}
              </button>
            )}
          </div>
          
          {/* Page Navigation */}
          <PageNavigation 
            data={data}
            language={language}
            collection={collection}
            showPrevious={true}
            showHome={true}
          />  
          
          {/* Consent Popup */}
          <ConsentPopup
            isOpen={showConsentPopup}
            onClose={handleConsentDeclined}
            onAccept={onConsentAccept}
            language={language}
            data={data}
          />
          
          </div>
        </div>
      </div>
    </>
  );
}