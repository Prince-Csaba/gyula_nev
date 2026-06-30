'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useTranslations } from '../../hooks/useTranslations';

export default function ConsentPopup({ isOpen, onClose, onAccept, language = 'hu', data = {} }) {
  const [consentChecks, setConsentChecks] = useState({
    dataProcessing: false,
    locationTracking: false,
    photoAnalysis: false,
    termsAndConditions: false
  });

  // Get collection-based theming
  const { collection } = useTranslations(data);
  
  // Determine theme colors based on collection
  const getThemeColors = () => {
    if (collection === 'areopolis') {
      return {
        bgOverlay: 'bg-green-100 bg-opacity-95',
        headerBg: 'bg-green-600',
        headerText: 'text-green-100',
        borderColor: 'border-green-200',
        checkboxColor: 'text-green-600',
        focusRing: 'focus:ring-green-500',
        buttonBg: 'bg-green-600 hover:bg-green-700'
      };
    } else { // corvinus or default
      return {
        bgOverlay: 'bg-stone-100 bg-opacity-95',
        headerBg: 'bg-stone-600',
        headerText: 'text-stone-100',
        borderColor: 'border-stone-200',
        checkboxColor: 'text-stone-600',
        focusRing: 'focus:ring-stone-500',
        buttonBg: 'bg-stone-600 hover:bg-stone-700'
      };
    }
  };

  const themeColors = getThemeColors();

  const handleCheckboxChange = (key) => {
    setConsentChecks(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const allChecked = Object.values(consentChecks).every(checked => checked);

  const handleAccept = () => {
    if (allChecked) {
      onAccept();
    }
  };

  const getTexts = () => {
    switch (language) {
      case 'en':
        return {
          title: 'User Consent Required',
          subtitle: 'Before we begin, please read and accept the following terms:',
          dataProcessing: 'I consent to the processing of my personal data for the purpose of this interactive experience',
          locationTracking: 'I allow the application to access my location for GPS-based features',
          photoAnalysis: 'I consent to photo analysis for interactive challenges (photos are not stored)',
          termsAndConditions: 'I have read and accept the terms and conditions of use',
          infoLinkLabel: 'Information notice',
          acceptButton: 'Accept and Continue',
          cancelButton: 'Cancel',
          allRequiredText: 'All consents are required to continue'
        };
      case 'de':
        return {
          title: 'Benutzereinwilligung erforderlich',
          subtitle: 'Bevor wir beginnen, lesen Sie bitte die folgenden Bedingungen und akzeptieren Sie sie:',
          dataProcessing: 'Ich stimme der Verarbeitung meiner personenbezogenen Daten für diese interaktive Erfahrung zu',
          locationTracking: 'Ich erlaube der Anwendung, auf meinen Standort für GPS-basierte Funktionen zuzugreifen',
          photoAnalysis: 'Ich stimme der Fotoanalyse für interaktive Herausforderungen zu (Fotos werden nicht gespeichert)',
          termsAndConditions: 'Ich habe die Nutzungsbedingungen gelesen und akzeptiert',
          infoLinkLabel: 'Hinweis',
          acceptButton: 'Akzeptieren und fortfahren',
          cancelButton: 'Abbrechen',
          allRequiredText: 'Alle Einwilligungen sind erforderlich, um fortzufahren'
        };
      default: // Hungarian
        return {
          title: 'Felhasználói Beleegyezés Szükséges',
          subtitle: 'Mielőtt elkezdénénk, kérjük olvassa el és fogadja el az alábbi feltételeket:',
          dataProcessing: 'Hozzájárulok személyes adataim feldolgozásához ezen interaktív élmény céljából',
          locationTracking: 'Engedélyezem az alkalmazásnak, hogy hozzáférjen a helyzetemhez GPS-alapú funkciókhoz',
          photoAnalysis: 'Hozzájárulok a fotóelemzéshez interaktív kihívásokhoz (a fotók nem kerülnek tárolásra)',
          termsAndConditions: 'Elolvastam és elfogadom a használati feltételeket',
          infoLinkLabel: 'Tájékoztató',
          acceptButton: 'Elfogadás és folytatás',
          cancelButton: 'Mégse',
          allRequiredText: 'Minden hozzájárulás szükséges a folytatáshoz'
        };
    }
  };

  const texts = getTexts();

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 ${themeColors.bgOverlay} flex items-center justify-center z-50 p-4`}>
      <div className={`bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto border-2 ${themeColors.borderColor}`}>
        {/* Header */}
        <div className={`${themeColors.headerBg} text-white p-6 rounded-t-xl`}>
          <h2 className="text-xl font-bold mb-2">{texts.title}</h2>
          <p className={`${themeColors.headerText} text-sm`}>{texts.subtitle}</p>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Consent Checkboxes */}
          <div className="space-y-4 mb-6">
            {/* Data Processing Consent */}
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecks.dataProcessing}
                onChange={() => handleCheckboxChange('dataProcessing')}
                className={`mt-1 w-4 h-4 ${themeColors.checkboxColor} border-gray-300 rounded ${themeColors.focusRing}`}
              />
              <span className="text-sm text-gray-700 leading-relaxed">
                {texts.dataProcessing}
              </span>
            </label>

            {/* Location Tracking Consent */}
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecks.locationTracking}
                onChange={() => handleCheckboxChange('locationTracking')}
                className={`mt-1 w-4 h-4 ${themeColors.checkboxColor} border-gray-300 rounded ${themeColors.focusRing}`}
              />
              <span className="text-sm text-gray-700 leading-relaxed">
                {texts.locationTracking}
              </span>
            </label>

            {/* Photo Analysis Consent */}
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecks.photoAnalysis}
                onChange={() => handleCheckboxChange('photoAnalysis')}
                className={`mt-1 w-4 h-4 ${themeColors.checkboxColor} border-gray-300 rounded ${themeColors.focusRing}`}
              />
              <span className="text-sm text-gray-700 leading-relaxed">
                {texts.photoAnalysis}
              </span>
            </label>

            {/* Terms and Conditions Consent */}
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecks.termsAndConditions}
                onChange={() => handleCheckboxChange('termsAndConditions')}
                className={`mt-1 w-4 h-4 ${themeColors.checkboxColor} border-gray-300 rounded ${themeColors.focusRing}`}
              />
              <span className="text-sm text-gray-700 leading-relaxed">
                {texts.termsAndConditions}{' '}
                <Link
                  href={`/${language}/tajekoztato`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline"
                  onClick={(event) => event.stopPropagation()}
                >
                  ({texts.infoLinkLabel})
                </Link>
              </span>
            </label>
          </div>

          {/* Required Notice */}
          {!allChecked && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
              <p className="text-amber-700 text-sm text-center">
                ⚠️ {texts.allRequiredText}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleAccept}
              disabled={!allChecked}
              className={`flex-1 px-6 py-3 rounded-lg font-medium text-white transition-all duration-200 ${
                allChecked
                  ? `${themeColors.buttonBg} shadow-lg`
                  : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              ✓ {texts.acceptButton}
            </button>
            
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all duration-200"
            >
              ✕ {texts.cancelButton}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}