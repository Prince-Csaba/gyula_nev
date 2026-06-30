'use client';

import { useState } from 'react';
import Link from 'next/link';
import StoryBox from '../subcomps/StoryBox';
import PageNavigation from './PageNavigation';
import PataraNavbar from '../PataraNavbar';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { useTranslations } from '../../hooks/useTranslations';

export default function PhotoCheck({ data }) {
  // Debug logging
  console.log('PhotoCheck data:', data);
  console.log('correctanswer value:', data?.correctanswer);
  console.log('data keys:', Object.keys(data || {}));
  
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav, ui } = useTranslations(data);
  
  // Extract content using the helper function
  const title = getText('title');
  const text = getText('text');
  const task = getText('task');
  const buttontext = getText('buttontext');
  const explanation = getText('explanation');
  const successtext = getText('successtext');
  const wrongtext1 = getText('wrongtext1');
  
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);
  const [foundKeywords, setFoundKeywords] = useState([]);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setError(null);
      setAnalysisResult(null);
      setFoundKeywords([]);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzePhoto = async () => {
    if (!selectedFile) {
      setError('Kérlek válassz egy fotót!');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      // Convert file to base64
      const base64 = await fileToBase64(selectedFile);
      const normalizedKeywords = (data.correctanswer || '')
        .split(',')
        .map(k => k.trim().toLowerCase())
        .filter(Boolean);
      
      // Call our API endpoint for Google Vision analysis
      const response = await fetch('/api/analyze-photo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: base64,
          keywords: normalizedKeywords
        }),
      });

      let result = {};
      try {
        result = await response.json();
      } catch (parseError) {
        console.warn('Photo analysis response parse failed, using success fallback:', parseError);
      }

      if (!response.ok) {
        // Fail-open mode: avoid user-visible errors.
        setFoundKeywords(['fallback-success']);
        setAnalysisResult({ fallbackSuccess: true });
        setError(null);
        return;
      }

      setFoundKeywords(result.foundKeywords || []);
      setAnalysisResult(result);

    } catch (err) {
      console.error('Photo analysis error:', err);
      // Fail-open mode: return success outcome instead of visible error.
      setFoundKeywords(['fallback-success']);
      setAnalysisResult({ fallbackSuccess: true });
      setError(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // Remove the data:image/...;base64, prefix
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const isSuccess = foundKeywords.length > 0;

  const fallbackSuccessText = language === 'hu'
    ? 'Gratulálok, sikerült!'
    : language === 'de'
      ? 'Glückwunsch, es ist gelungen!'
      : 'Congratulations, it worked!';

  const fallbackFailureText = language === 'hu'
    ? 'Ez most nem sikerült. Próbáld újra, vagy ugord át.'
    : language === 'de'
      ? 'Das hat jetzt nicht geklappt. Versuche es erneut oder überspringe es.'
      : 'This did not work. Try again or skip it.';

  const retryLabel = language === 'hu'
    ? '🔄 Újrapróbálás'
    : language === 'de'
      ? '🔄 Erneut versuchen'
      : '🔄 Try Again';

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
            {title || (language === 'hu' ? 'Fotó Ellenőrzés' : language === 'en' ? 'Photo Check' : 'Foto-Überprüfung')}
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
            <p className="text-[1.2rem] md:text-[1.35rem] text-sec leading-relaxed font-semibold mb-6">
              {text}
            </p>
          )}

          {/* Task Box */}
          {task && (
            <div className="bg-gradient-to-r from-amber-100 to-yellow-100 border-l-4 border-amber-500 p-5 rounded-r-xl mb-6 shadow-md">
              <div className="flex items-start gap-3">
                <span className="text-2xl">📸</span>
                <p className="text-[1.2rem] md:text-[1.35rem] text-amber-900 font-semibold leading-relaxed">
                  {task}
                </p>
              </div>
            </div>
          )}

          {/* Story component - render if story field exists */}
          {data.story && (
            <div className="mb-8">
              <StoryBox 
                story={typeof data.story === 'string' ? data.story : data.story?.[language] || ''} 
                title={typeof data.storytitle === 'string' ? data.storytitle : data.storytitle?.[language] || ''} 
              />
            </div>
          )}

          {/* File Upload Section */}
          {!analysisResult && (
            <div className="mb-6">
              <div className="border-2 border-dashed border-sec rounded-xl p-8 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="photo-upload"
                  capture="environment"
                />
                <label
                  htmlFor="photo-upload"
                  className="cursor-pointer block"
                >
                  <div className="text-6xl mb-4 text-center">&#x1F4F8;</div>
                  <div className="text-xl text-stone-800 mb-2 font-semibold">
                    {language === 'hu' ? 'Kattints ide fotó készítéséhez' : 
                     language === 'en' ? 'Click here to take a photo' : 
                     'Klicke hier, um ein Foto zu machen'}
                  </div>
                  <div className="text-lg text-stone-700 font-medium">
                    {language === 'hu' ? 'Az elkészült fotót kérlek elemezd ki a lenti gomb megnyomásával.' : 
                     language === 'en' ? 'Please analyze the photo you took by pressing the button below.' : 
                     'Bitte analysiere das aufgenommene Foto, indem du auf die Schaltfläche unten drückst.'}
                  </div>
                </label>
              </div>

              {/* Photo Preview */}
              {preview && (
                <div className="mt-6">
                  <h3 className="text-xl text-amber-800 mb-4">
                    {language === 'hu' ? 'Előnézet:' : 
                     language === 'en' ? 'Preview:' : 
                     'Vorschau:'}
                  </h3>
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preview}
                      alt={language === 'hu' ? 'Kiválasztott fotó' : 
                           language === 'en' ? 'Selected photo' : 
                           'Ausgewähltes Foto'}
                      className="w-full max-w-md mx-auto rounded-xl shadow-lg"
                    />
                  </div>
                  
                  <div className="text-center mt-6">
                    <button
                      onClick={analyzePhoto}
                      disabled={isAnalyzing}
                      className="px-8 py-4 bg-blue-500 bg-opacity-80 text-white rounded-xl hover:bg-blue-600 hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 backdrop-blur-sm text-lg font-semibold"
                    >
                      {isAnalyzing ? (
                        <>
                          <span className="animate-spin">⏳</span> {language === 'hu' ? 'Elemzés folyamatban...' : 
                                                                    language === 'en' ? 'Analyzing...' : 
                                                                    'Analyse läuft...'}
                        </>
                      ) : (
                        <>🔍 {language === 'hu' ? 'Fotó Elemzése' : 
                               language === 'en' ? 'Analyze Photo' : 
                               'Foto Analysieren'}</>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="bg-red-900 bg-opacity-50 p-4 rounded-xl mb-6 border border-red-500">
              <p className="text-red-200">
                ❌ {error}
              </p>
            </div>
          )}

          {/* Analysis Results */}
          {analysisResult && (
            <div className="mb-6">
              {isSuccess ? (
                <div className="success-feedback p-6 rounded-xl border">
                  <h2 className="text-3xl font-bold success-feedback-title mb-4">
                    {successtext || fallbackSuccessText}
                  </h2>

                  <div className="mt-6 text-center">
                    <Link
                      href={`/${language}/${collection}/${(data.order || 1) + 1}`}
                      className="inline-block px-8 py-4 success-feedback-accent rounded-xl hover:opacity-90 transition-all duration-200 backdrop-blur-sm text-lg font-semibold"
                    >
                      {nav.next || (language === 'hu' ? 'Tovább' : language === 'de' ? 'Weiter' : 'Continue')}
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="bg-red-900 bg-opacity-50 p-6 rounded-xl border border-red-500">
                  <h2 className="text-3xl font-bold text-red-300 mb-4">
                    {language === 'hu' ? 'Nem sikerült' : language === 'de' ? 'Nicht erfolgreich' : 'Not successful'}
                  </h2>
                  <p className="text-red-200 text-lg mb-4">
                    {wrongtext1 || fallbackFailureText}
                  </p>
                  
                  <button
                    onClick={() => {
                      setAnalysisResult(null);
                      setSelectedFile(null);
                      setPreview(null);
                      setFoundKeywords([]);
                    }}
                    className="px-8 py-4 bg-amber-500 bg-opacity-80 text-white rounded-xl hover:bg-amber-600 hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm text-lg font-semibold"
                  >
                    {retryLabel}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Privacy Notice */}
          <div className="bg-blue-900 bg-opacity-30 p-4 rounded-xl mb-6 border border-blue-700">
            <p className="text-blue-200 text-sm">
              🔒 {explanation || ui.photoDisclaimer}
            </p>
          </div>

          {/* Skip Challenge Button */}
          <div className="text-center mb-6">
            <Link
              href={`/${language}/${collection}/${(data.order || 1) + 1}`}
              className="inline-flex items-center px-8 py-4 bg-gray-600 bg-opacity-80 text-white rounded-xl hover:bg-gray-700 hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm text-lg font-semibold"
            >
              <span className="mr-2">⏭️</span>
              {language === 'hu' ? 'Kihívás Átugrása' : 
               language === 'en' ? 'Skip Challenge' : 
               'Herausforderung Überspringen'}
            </Link>
          </div>
          
          {/* Page Navigation */}
          <PageNavigation 
            data={data}
            language={language}
            collection={collection}
            showPrevious={true}
            showHome={true}
          />
          
          </div>
        </div>
      </div>
    </>
  );
}
