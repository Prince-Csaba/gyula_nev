'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import StoryBox from '../subcomps/StoryBox';
import PageNavigation from './PageNavigation';
import PataraNavbar from '../PataraNavbar';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { useTranslations } from '../../hooks/useTranslations';

export default function ImageSelector({ data }) {
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav, ui } = useTranslations(data);
  
  // Extract content using the helper function
  const title = getText('title') || (language === 'hu' ? 'Válaszd ki a helyes képet!' : language === 'de' ? 'Wähle das richtige Bild aus!' : 'Select the correct image!');
  const text = getText('text');
  const question = getText('question');
  
  // Get image data and correct answer
  const images = data.images || []; // Array of image paths
  const correctAnswerNumber = parseInt(getText('correctanswer') || data.correctanswer); // 1-4
  
  console.log('ImageSelector Debug:', {
    data,
    images,
    correctAnswerNumber,
    imagesLength: images.length
  });
  
  const [selectedImageIndex, setSelectedImageIndex] = useState(null); // 0-based index
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleImageSelect = (index) => {
    setSelectedImageIndex(index);
    // Convert 0-based index to 1-based number for comparison
    const selectedNumber = index + 1;
    const correct = selectedNumber === correctAnswerNumber;
    setIsCorrect(correct);
    setShowResult(true);
  };

  const resetSelection = () => {
    setSelectedImageIndex(null);
    setShowResult(false);
    setIsCorrect(false);
  };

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

      {/* Story component - render if story field exists */}
      {data.story && (
        <div className="mb-8">
          <StoryBox 
            story={typeof data.story === 'string' ? data.story : data.story?.[language] || ''} 
            title={typeof data.storytitle === 'string' ? data.storytitle : data.storytitle?.[language] || ''} 
          />
        </div>
      )}

      {/* Question */}
      {question && (
        <div className="mb-8">
          <p className="text-[1.2rem] md:text-[1.35rem] text-sec leading-relaxed font-semibold">
            {question}
          </p>
        </div>
      )}

      {/* Image Options */}
      {images.length > 0 ? (
        <div className="space-y-4 mb-8">
          {images.map((imagePath, index) => {
            const imageNumber = index + 1;
            const isSelected = selectedImageIndex === index;
            const isCorrectImage = showResult && imageNumber === correctAnswerNumber;
            const isWrongSelection = showResult && isSelected && !isCorrect;
            
            return (
              <div
                key={index}
                onClick={() => !showResult && handleImageSelect(index)}
                className={`relative cursor-pointer transition-all duration-300 rounded-xl overflow-hidden border-4 ${
                  showResult
                    ? isCorrectImage
                      ? 'success-feedback'
                      : isWrongSelection
                      ? 'error-feedback'
                      : 'border-gray-300 opacity-60'
                    : 'border-transparent hover:border-amber-400 hover:shadow-lg'
                }`}
              >
                {/* Image */}
                <div className="relative">
                  <Image
                    src={imagePath.startsWith('/') ? imagePath : `/images/${collection}/${imagePath}`}
                    alt={`${language === 'hu' ? 'Válaszlehetőség' : language === 'de' ? 'Auswahlmöglichkeit' : 'Choice option'} ${imageNumber}`}
                    width={800}
                    height={400}
                    className="w-full h-64 md:h-80 object-cover"
                    onError={(e) => {
                      console.error('ImageSelector image loading error:', e.target.src);
                      e.target.style.display = 'none';
                    }}
                  />
                  
                  {/* Image Number Badge */}
                  <div className={`absolute top-4 left-4 w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${
                    showResult
                      ? isCorrectImage
                        ? 'success-feedback-accent'
                        : isWrongSelection
                        ? 'error-feedback-accent'
                        : 'bg-gray-500 text-white'
                      : 'bg-amber-600 text-white'
                  }`}>
                    {showResult && isCorrectImage && '✓'}
                    {showResult && isWrongSelection && '✗'}
                    {!showResult && imageNumber}
                    {showResult && !isCorrectImage && !isWrongSelection && imageNumber}
                  </div>
                  
                  {/* Selection Overlay */}
                  {!showResult && (
                    <div className="absolute inset-0 bg-transparent transition-all duration-300 flex items-center justify-center">
                      <div className="bg-opacity-90 px-6 py-3 rounded-xl opacity-0 hover:opacity-100 transition-opacity duration-300">
                        <span className="text-gray-800 font-semibold">
                          {language === 'hu' ? 'Kattints a kiválasztáshoz' : language === 'de' ? 'Zum Auswählen klicken' : 'Click to select'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Result Icons for Mobile */}
                {showResult && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    {isCorrectImage && (
                      <div className="success-feedback-accent text-6xl p-4 rounded-full">
                        ✓
                      </div>
                    )}
                    {isWrongSelection && (
                      <div className="error-feedback-accent text-6xl p-4 rounded-full">
                        ✗
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* No images available */
        <div className="bg-gray-100 border border-gray-300 rounded-xl p-8 mb-8 text-center">
          <div className="text-gray-600 mb-4">
            <div className="text-4xl mb-4">🖼️</div>
            <p className="text-lg">
              {language === 'hu' ? 'Nincsenek elérhető képek.' : language === 'de' ? 'Keine Bilder verfügbar.' : 'No images available.'}
            </p>
            <p className="text-sm text-gray-500 mt-2">
              {language === 'hu' ? 'Ellenőrizd az images mezőt a Firebase-ben.' : language === 'de' ? 'Prüfe das Feld images in Firebase.' : 'Check the images field in Firebase.'}
            </p>
          </div>
        </div>
      )}

      {/* Result */}
      {showResult && (
        <div className={`p-6 rounded-xl mb-8 border-2 ${
          isCorrect
            ? 'success-feedback'
            : 'error-feedback'
        }`}>
          <div className="text-center">
            <h3 className={`text-2xl font-bold mb-4 ${
              isCorrect ? 'success-feedback-title' : 'error-feedback-title'
            }`}>
              {isCorrect 
                ? (language === 'hu' ? 'Helyes válasz!' : language === 'de' ? 'Richtige Antwort!' : 'Correct answer!') 
                : (language === 'hu' ? 'Hibás válasz!' : language === 'de' ? 'Falsche Antwort!' : 'Wrong answer!')
              }
            </h3>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isCorrect ? (
                <Link
                  href={`/${language}/${collection}/${data.order + 1}`}
                  className="px-8 py-4 bg-succ text-white rounded-xl hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm text-lg font-semibold"
                >
                  {language === 'hu' ? 'Tovább →' : language === 'de' ? 'Weiter →' : 'Continue →'}
                </Link>
              ) : (
                <button
                  onClick={resetSelection}
                  className="px-8 py-3 retry-button-soft rounded-xl transition-all duration-200 backdrop-blur-sm"
                >
                  {language === 'en' ? 'Try again' : language === 'de' ? 'Erneut versuchen' : 'Próbáld újra'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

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