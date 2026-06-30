'use client';

import Link from 'next/link';
import PageNavigation from './PageNavigation';
import DecorativeSymbol from './DecorativeSymbol';
import PataraNavbar from '../PataraNavbar';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { useTranslations } from '../../hooks/useTranslations';

export default function Narrative({ data }) {
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav, ui } = useTranslations(data);

  // Extract content using the helper function
  const title = getText('title');
  const text = getText('text');

  // Function to format text with bold and other formatting
  const formatText = (text) => {
    if (!text) return '';
    
    // Replace **text** with bold formatting
    return text
      .split(/(\*\*.*?\*\*)/)
      .map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={index} className="font-bold text-amber-600">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return part;
      });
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
        className={isPatara ? 'min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-transparent' : 'min-h-screen flex items-center justify-center p-4 bg-transparent'}
      >
        <div className="max-w-4xl w-full">
          <div className="bg-transparent p-8 md:p-12">
          
          {/* Title */}
          {title && (
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-sec mb-4">
                {title}
              </h1>
              <div className="w-24 h-1 bg-amber-600 mx-auto rounded-full"></div>
            </div>
          )}

          {/* Main Narrative Text */}
          {text && (
            <div className="prose prose-lg md:prose-xl max-w-none">
              <div className="text-[1.2rem] md:text-[1.35rem] text-stone-700 leading-relaxed font-semibold space-y-6">
                {text.split('\n\n').map((paragraph, index) => (
                  <p key={index} className="text-justify">
                    {formatText(paragraph)}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Decorative Element */}
          <div className="text-center mt-8 mb-6">
            <div className="inline-flex items-center justify-center">
              <DecorativeSymbol collection={collection} className="text-amber-600 h-6 w-6" />
            </div>
          </div>

          {/* Continue Button */}
          <div className="text-center">
            <Link
              href={`/${language}/${collection}/${data.order + 1}`}
              className="px-8 py-4 bg-succ text-white rounded-xl hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm text-lg"
            >
              {nav.next || 'Tovább →'}
            </Link>
          </div>

          {/* Page Navigation */}
          <div className="mt-8">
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
      </div>
    </>
  );
}