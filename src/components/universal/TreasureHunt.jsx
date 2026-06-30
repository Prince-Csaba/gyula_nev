'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from '../../hooks/useTranslations';
import PageNavigation from './PageNavigation';

export default function TreasureHunt({ data }) {
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav, ui } = useTranslations(data);
  
  // Extract content using the helper function
  const title = getText('title');
  const text = getText('text');
  const explanation = getText('explanation');
  const successtext = getText('successtext');
  const difficultnav = getText('difficultnav');
  
  const [showWarning, setShowWarning] = useState(true);
  const [challengeCompleted, setChallengeCompleted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const getNextPageNumber = () => {
    return (data.order || 1) + 1;
  };

  const handleProceed = () => {
    setShowWarning(false);
  };

  const handleSkip = () => {
    const currentPage = data.order || 1;
    const skipAmount = parseInt(difficultnav) || 1;
    const nextPage = currentPage + skipAmount;
    window.location.href = `/${language}/${collection}/${nextPage}`;
  };

  const handleChallengeComplete = () => {
    setChallengeCompleted(true);
  };

  const renderInnerContent = () => {
    // Show warning first
    if (showWarning) {
      return (
        <>        
          {/* Title */}
          <h1 className="h1 text-sec">
            {title || (language === 'hu' ? 'Kincskereső Kihívás' : language === 'en' ? 'Treasure Hunt Challenge' : 'Schatzsuche Herausforderung')}
          </h1>

        {/* Warning Message */}
        <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 via-slate-50 to-stone-50 border-2 border-gray-300 rounded-2xl p-8 mb-8 shadow-xl">
          {/* Decorative elements */}
          <div className="absolute top-4 right-4 text-gray-300 opacity-30">
            <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L14.09 8.26L20 9L14.5 13L16.18 20L12 17L7.82 20L9.5 13L4 9L9.91 8.26L12 2Z"/>
            </svg>
          </div>
          <div className="absolute bottom-4 left-4 text-gray-300 opacity-20">
            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L14.09 8.26L20 9L14.5 13L16.18 20L12 17L7.82 20L9.5 13L4 9L9.91 8.26L12 2Z"/>
            </svg>
          </div>
          
          <div className="text-center relative z-10">
            {/* Treasure Icon */}
            <div className="text-8xl mb-6">🔍</div>
            
            {/* Warning Title */}
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              {language === 'hu' ? '⚡ Kincskereső Kihívás ⚡' : 
               language === 'en' ? '⚡ Treasure Hunt Challenge ⚡' : 
               '⚡ Schatzsuche Herausforderung ⚡'}
            </h2>
            
            {/* Warning Text */}
            <p className="text-xl text-gray-700 leading-relaxed mb-8 font-medium">
              {language === 'hu' 
                ? 'Most egy igazi kincskereső kihívás következik! Fel kell kutatnod egy különleges helyszínt vagy teljesítened kell egy feladatot. Készen állsz a kalandra?'
                : language === 'en' 
                ? 'A real treasure hunt challenge awaits! You need to find a special location or complete a task. Are you ready for the adventure?'
                : 'Eine echte Schatzsuche-Herausforderung erwartet dich! Du musst einen besonderen Ort finden und eine Aufgabe erfüllen. Bist du bereit für das Abenteuer?'
              }
            </p>

            {/* Challenge Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-white bg-opacity-60 rounded-lg p-4">
                <div className="text-2xl mb-2">🗺️</div>
                <p className="text-sm font-semibold text-gray-700">
                  {language === 'hu' ? 'Felfedezés' : language === 'en' ? 'Exploration' : 'Erkundung'}
                </p>
              </div>
              <div className="bg-white bg-opacity-60 rounded-lg p-4">
                <div className="text-2xl mb-2">🧩</div>
                <p className="text-sm font-semibold text-gray-700">
                  {language === 'hu' ? 'Logika' : language === 'en' ? 'Problem Solving' : 'Problemlösung'}
                </p>
              </div>
              <div className="bg-white bg-opacity-60 rounded-lg p-4">
                <div className="text-2xl mb-2">💰</div>
                <p className="text-sm font-semibold text-gray-700">
                  {language === 'hu' ? 'Kincskeresés' : language === 'en' ? 'Treasure Hunt' : 'Schatzsuche'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
          {/* Proceed Button */}
          <button
            onClick={handleProceed}
            className="group w-full sm:w-auto inline-flex items-center justify-center px-10 py-5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 text-xl font-bold shadow-2xl transform hover:scale-105"
          >
            <span className="text-2xl mr-3 group-hover:animate-pulse">🎯</span>
            {language === 'hu' ? 'Igen, kezdhetjük!' : 
             language === 'en' ? 'Yes, let\'s start!' : 
             'Ja, lass uns anfangen!'}
          </button>

          {/* Skip Button */}
          <button
            onClick={handleSkip}
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-gray-400 text-white rounded-xl hover:bg-gray-500 transition-all duration-200 text-lg font-medium shadow-lg"
          >
            <span className="text-xl mr-3">⏭️</span>
            {language === 'hu' ? 'Átugrás' : 
             language === 'en' ? 'Skip' : 
             'Überspringen'}
          </button>
        </div>
        </>
      );
    }

    // Show completion screen if challenge is completed
    if (challengeCompleted) {
      return (
        <div className="text-center p-8 bg-green-50 border border-green-200 rounded-xl">
        <div className="text-6xl mb-6">🏆</div>
        <h1 className="text-3xl font-bold text-green-800 mb-4">
          {language === 'hu' ? 'Kihívás Teljesítve!' : 
           language === 'en' ? 'Challenge Completed!' : 
           'Herausforderung Abgeschlossen!'}
        </h1>
        <p className="text-xl text-gray-700 mb-8">
          {successtext || (language === 'hu' ? 'Sikeresen teljesítetted a kincskereső kihívást!' : 
                           language === 'en' ? 'You successfully completed the treasure hunt challenge!' : 
                           'Du hast die Schatzsuche-Herausforderung erfolgreich abgeschlossen!')}
        </p>
        <a
          href={`/${language}/${collection}/${getNextPageNumber()}`}
          className="inline-flex items-center px-8 py-4 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all duration-200 text-xl font-bold shadow-lg"
        >
          <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {nav.next || (language === 'hu' ? 'Tovább' : 
                       language === 'en' ? 'Continue' : 
                       'Weiter')}
        </a>
      </div>
      );
    }

    // Main treasure hunt content
    return (
    <>      
      {/* Title */}
      <h1 className="h1 text-sec">
        {title || (language === 'hu' ? 'Kincskereső Feladat' : 
                   language === 'en' ? 'Treasure Hunt Task' : 
                   'Schatzsuche Aufgabe')}
      </h1>
      
      {/* Layered Content Indicator */}
      {data.layered && (
        <div className="bg-amber-100 border border-amber-300 rounded-lg p-3 mb-6">
          <div className="text-amber-800 text-sm font-medium">
            🎯 Layered Content Detected: {data.layered}
          </div>
        </div>
      )}
      
      {/* Main Challenge Description */}
      {text && (
        <div className="relative overflow-hidden bg-gradient-to-r from-gray-50 via-slate-50 to-stone-50 border-2 border-gray-300 rounded-2xl p-8 mb-8 shadow-lg">
          {/* Decorative corner elements */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-gray-200 rounded-full -translate-y-10 translate-x-10 opacity-30"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-stone-200 rounded-full translate-y-8 -translate-x-8 opacity-30"></div>
          
          <div className="relative z-10">
            {/* Title row with icon */}
            <div className="flex items-center mb-4">
              <div className="text-5xl mr-6">🗺️</div>
              <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                <span className="mr-2">⚡</span>
                {language === 'hu' ? 'A Kihívás:' : 
                 language === 'en' ? 'The Challenge:' : 
                 'Die Herausforderung:'}
              </h3>
            </div>
            
            {/* Text content covering full width */}
            <div className="bg-white bg-opacity-70 rounded-lg p-4">
              <p className="text-lg text-gray-700 leading-relaxed font-medium">
                {text}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Challenge Instructions */}
      {explanation && (
        <div className="bg-blue-50 border border-blue-300 rounded-xl p-6 mb-8 shadow-md">
          <div className="flex items-center justify-center mb-3">
            <span className="text-2xl mr-2">💡</span>
            <h4 className="text-lg font-semibold text-blue-800">
              {language === 'hu' ? 'Fontos tudnivalók:' : 
               language === 'en' ? 'Important Information:' : 
               'Wichtige Informationen:'}
            </h4>
          </div>
          <div className="text-blue-800 leading-relaxed text-center">
            {explanation}
          </div>
        </div>
      )}

      {/* Action Card */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-2xl p-8 mb-8 shadow-lg">
        <div className="text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-2xl font-bold text-green-800 mb-4">
            {language === 'hu' ? 'Teljesítsd a Kihívást!' : 
             language === 'en' ? 'Complete the Challenge!' : 
             'Erfülle die Herausforderung!'}
          </h3>
          
          {/* Mock Challenge Completion Button */}
          <button
            onClick={handleChallengeComplete}
            className="group inline-flex items-center px-10 py-5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 text-xl font-bold shadow-2xl transform hover:scale-105"
          >
            <span className="text-3xl mr-4 group-hover:rotate-12 transition-transform">🔍</span>
            {language === 'hu' ? 'Kihívás Teljesítése' : 
             language === 'en' ? 'Complete Challenge' : 
             'Herausforderung Abschließen'}
          </button>
        </div>
      </div>

      {/* Help Section */}
      <div className="text-center">
        <button
          onClick={() => {
            console.log('Help button clicked, current showHelp:', showHelp);
            console.log('data.image:', data.image);
            setShowHelp(!showHelp);
          }}
          className="bg-stone-50 hover:bg-stone-100 rounded-lg p-4 border border-stone-200 transition-all duration-200 w-full"
        >
          <div className="flex items-center justify-center mb-2">
            <span className="text-xl mr-2">❓</span>
            <p className="text-sm font-semibold text-stone-700">
              {language === 'hu' ? 'Segítség' : 
               language === 'en' ? 'Help' : 
               'Hilfe'}
            </p>
            <div className={`ml-2 text-stone-600 transition-transform duration-200 ${showHelp ? 'rotate-180' : ''}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          <p className="text-sm text-stone-600">
            {language === 'hu' ? 'Kövesd a feladat utasításait a kincskereső kihívás teljesítéséhez!' : 
             language === 'en' ? 'Follow the task instructions to complete the treasure hunt challenge!' : 
             'Befolge die Aufgabenanweisungen, um die Schatzsuche-Herausforderung abzuschließen!'}
          </p>
        </button>
        
        {/* Help Image - Show even without data.image for testing */}
        {showHelp && (
          <div className="mt-6">
            {data.image ? (
              <div className="relative inline-block max-w-full">
                <Image
                  src={`/images/${collection}/${data.image}`}
                  alt="Segítség"
                  width={600}
                  height={400}
                  className="rounded-xl shadow-lg object-cover max-w-full h-auto"
                  style={{ maxHeight: '400px' }}
                  onError={(e) => {
                    console.error('Help image loading error:', e.target.src);
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            ) : (
              <div className="bg-yellow-100 border border-yellow-400 rounded-lg p-4">
                <p className="text-yellow-800">
                  Debug: showHelp is {showHelp.toString()}, but data.image is: {data.image || 'undefined'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
      </>
    );
  };

  return (
    <>
      {renderInnerContent()}
      
      {/* Page Navigation */}
      <div className="mt-12">
        <PageNavigation
          data={data}
          language={language}
          collection={collection}
          showPrevious={true}
          showHome={true}
        />
      </div>
    </>
  );
}