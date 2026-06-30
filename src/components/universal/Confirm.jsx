'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from '../../hooks/useTranslations';
import { ThemeProvider } from '../../contexts/ThemeContext';
import PataraNavbar from '../PataraNavbar';
import PageNavigation from './PageNavigation';

export default function Confirm({ data }) {
  const [selectedChoice, setSelectedChoice] = useState(null);
  const router = useRouter();

  // Get all translation and language logic from custom hook
  const { language, collection, getText } = useTranslations(data);

  // Extract content using the helper function
  const title = getText('title');
  const text = getText('text');

  // Get button texts with fallbacks
  const yesText = data.buttons?.yes?.[language] || data.buttons?.yes || (language === 'hu' ? 'Igen' : language === 'de' ? 'Ja' : 'Yes');
  const noText = data.buttons?.no?.[language] || data.buttons?.no || (language === 'hu' ? 'Nem' : language === 'de' ? 'Nein' : 'No');

  // Handle choice selection
  const handleChoice = (choice) => {
    setSelectedChoice(choice);
    
    // Determine next slide based on choice
    let nextSlide;
    if (choice === 'yes') {
      nextSlide = data.yesNextSlide || data.order + 1;
    } else {
      nextSlide = data.noNextSlide || data.order + 1;
    }

    // Navigate to next slide after short delay for visual feedback
    setTimeout(() => {
      router.push(`/${language}/${collection}/${nextSlide}`);
    }, 300);
  };

  // Check if this is a patara story to use specific background
  const isPatara = collection && (collection.includes('patara') || collection === 'patara_oszman' || collection === 'patara_magyar');
  
  return (
    <>
      {/* Patara Navbar - only show for patara stories */}
      {isPatara && (
        <ThemeProvider story="patara">
          <PataraNavbar currentLanguage={language} />
        </ThemeProvider>
      )}
      
      <div 
        className={`${isPatara ? 'min-h-[calc(100vh-64px)]' : 'min-h-screen'} flex items-center justify-center p-4 ${isPatara ? '' : 'bg-pri'}`}
      >
        <div className="max-w-4xl w-full">
          <div className="p-8 md:p-12">
            
            {/* Title */}
            {title && (
              <div className="text-center mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-stone-800 mb-4">
                  {title}
                </h1>
                <div className="w-24 h-1 bg-amber-600 mx-auto rounded-full" />
              </div>
            )}

            {/* Question Text */}
            {text && (
              <div className="text-center mb-12">
                <div className="text-xl md:text-2xl text-stone-700 leading-relaxed font-semibold max-w-3xl mx-auto">
                  {text.split('\n\n').map((paragraph, index) => (
                    <p key={index} className="mb-4 last:mb-0">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Choice Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              
              {/* Yes Button */}
              <button
                onClick={() => handleChoice('yes')}
                disabled={selectedChoice !== null}
                className={`px-12 py-4 rounded-xl font-bold text-xl transition-all duration-200 min-w-[150px] ${
                  selectedChoice === null ? 'hover:scale-105 shadow-md hover:shadow-lg' :
                  selectedChoice === 'yes' ? 'scale-105 shadow-lg' :
                  'cursor-not-allowed opacity-50'
                }`}
                style={selectedChoice !== 'no' ? {
                  backgroundColor: 'var(--success-feedback-border)',
                  color: 'var(--success-feedback-text)',
                  border: '2px solid var(--success-feedback-border)'
                } : {
                  backgroundColor: '#d6d3d1',
                  color: '#78716c'
                }}
              >
                ✓ {yesText}
              </button>

              {/* No Button */}
              <button
                onClick={() => handleChoice('no')}
                disabled={selectedChoice !== null}
                className={`px-12 py-4 rounded-xl font-bold text-xl transition-all duration-200 min-w-[150px] ${
                  selectedChoice === null ? 'hover:scale-105 shadow-md hover:shadow-lg' :
                  selectedChoice === 'no' ? 'scale-105 shadow-lg' :
                  'cursor-not-allowed opacity-50'
                }`}
                style={selectedChoice !== 'yes' ? {
                  backgroundColor: 'var(--error-feedback-border)',
                  color: 'var(--error-feedback-text)',
                  border: '2px solid var(--error-feedback-border)'
                } : {
                  backgroundColor: '#d6d3d1',
                  color: '#78716c'
                }}
              >
                ✗ {noText}
              </button>
            </div>

            {/* Selected Choice Feedback */}
            {selectedChoice && (
              <div className="text-center mt-8">
                <div className="text-lg text-stone-600">
                  {language === 'hu' ? 'Válaszod:' : language === 'de' ? 'Deine Wahl:' : 'Your choice:'}
                  <span className={`ml-2 font-bold ${selectedChoice === 'yes' ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedChoice === 'yes' ? yesText : noText}
                  </span>
                </div>
              </div>
            )}

            {/* Page Navigation */}
            <div className="mt-8">
              <PageNavigation
                data={data}
                language={language}
                collection={collection}
                showPrevious={true}
                showHome={true}
                showNext={false}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}