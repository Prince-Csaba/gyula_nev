'use client';

import { useParams } from 'next/navigation';
import { useLanguage, useTranslatedContent } from '../../contexts/LanguageContext';

export default function DifficultTerrain({ data, onProceed, onSkip }) {
  const params = useParams();
  const language = params?.language || 'hu';
  const translatedContent = useTranslatedContent(data, language);

  // Get multilingual content
  const title = typeof translatedContent.title === 'string' ? translatedContent.title : translatedContent.title?.[language] || data.title || '';

  return (
    <>
      {/* Gothic background element */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-gray-800 rounded-full opacity-10 -z-10"></div>
      
      {/* Title */}
      <h1 className="h1 text-sec">
        {title}
      </h1>

      {/* Warning Message */}
      <div className="bg-orange-50 border-2 border-orange-300 rounded-xl p-8 mb-8 relative z-10">
        <div className="text-center">
          {/* Warning Icon */}
          <div className="text-6xl mb-4">⚠️</div>
          
          {/* Warning Title */}
          <h2 className="text-2xl font-bold text-orange-800 mb-4">
            {language === 'hu' ? 'Nehéz terep' : language === 'de' ? 'Schwieriges Gelände' : 'Difficult Terrain'}
          </h2>
          
          {/* Warning Text */}
          <p className="text-lg text-orange-700 leading-relaxed mb-6">
            {language === 'hu' 
              ? 'Ez az útvonal nehéz terepen vezet át. Csak akkor folytasd, ha megfelelő felszerelésed van és biztonságban érzed magad. Ha nem, kérlek, ugord át ezt a feladatot.'
              : language === 'de'
                ? 'Diese Strecke führt durch schwieriges Gelände. Gehe nur weiter, wenn du passende Ausrüstung hast und dich sicher fühlst. Wenn nicht, überspringe bitte diese Aufgabe.'
                : 'This route leads through difficult terrain. Only proceed if you have appropriate equipment and feel safe. If not, please skip this task.'
            }
          </p>

          {/* Additional Safety Notice */}
          <div className="bg-orange-100 rounded-lg p-4 mb-6">
            <p className="text-sm text-orange-600">
              {language === 'hu'
                ? '⛰️ Ajánljuk: megfelelő cipő, víz, és óvatosság'
                : language === 'de'
                  ? '⛰️ Empfohlen: geeignetes Schuhwerk, Wasser und Vorsicht'
                  : '⛰️ Recommended: proper footwear, water, and caution'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center relative z-10">
        {/* Proceed Button */}
        <button
          onClick={onProceed}
          className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-orange-500 text-white rounded-xl hover:opacity-80 transition-all duration-200 text-lg font-bold shadow-lg"
        >
          <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
          {language === 'hu' ? 'Megértettem, folytatom' : language === 'de' ? 'Verstanden, weiter' : 'I understand, proceed'}
        </button>

        {/* Skip Button */}
        <button
          onClick={onSkip}
          className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-gray-500 text-white rounded-xl hover:opacity-80 transition-all duration-200 text-lg font-bold shadow-lg"
        >
          <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8" />
          </svg>
          ⏭️ {language === 'hu' ? 'Átugrás' : language === 'de' ? 'Überspringen' : 'Skip'}
        </button>
      </div>

      {/* Bottom spacing */}
      <div className="mt-12"></div>
    </>
  );
}