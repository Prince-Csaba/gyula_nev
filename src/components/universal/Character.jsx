'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import PageNavigation from './PageNavigation';
import CharacterProfile from './CharacterProfile';
import Inventory from './Inventory';
import DecorativeSymbol from './DecorativeSymbol';
import { useTranslations } from '../../hooks/useTranslations';
import { useCharacters } from '../../contexts/CharacterContext';
import PataraNavbar from '../PataraNavbar';
import { ThemeProvider } from '../../contexts/ThemeContext';

export default function Character({ data }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [characterData, setCharacterData] = useState(null);
  const [inventorySolved, setInventorySolved] = useState(false);
  const { getCharacterForGame } = useCharacters();
  
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav, ui } = useTranslations(data);

  const resolveLocalizedText = (value, fallback = '') => {
    if (typeof value === 'string' || typeof value === 'number') {
      return String(value);
    }

    if (value && typeof value === 'object') {
      return value[language] || value.hu || value.en || value.de || Object.values(value)[0] || fallback;
    }

    return fallback;
  };

  // Extract content using the helper function
  const title = getText('title');
  const text = getText('text');
  const characterName = resolveLocalizedText(data.character?.name, 'Character');
  const characterImage = data.character?.image;
  const characterPosition = data.character?.position || 'right';
  const inventoryItems = Array.isArray(data.inventory?.items)
    ? data.inventory.items
    : Array.isArray(data.inventoryItems)
      ? data.inventoryItems
      : [];
  const hasInventory = Boolean(data.inventory) || inventoryItems.length > 0;
  const canGoForward = !hasInventory || inventorySolved;

  useEffect(() => {
    setInventorySolved(false);
  }, [data.order]);
  
  // Load character data when character is clicked
  useEffect(() => {
    if (data.character?.id && !characterData) {
      getCharacterForGame(data.character.id).then(character => {
        if (character) {
          setCharacterData(character);
        }
      });
    }
  }, [data.character?.id, getCharacterForGame, characterData]);

  // Handle character click to open profile
  const handleCharacterClick = () => {
    if (characterData || data.character) {
      setIsProfileOpen(true);
    }
  };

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

  // Check if this is a patara story to show navbar
  const isPatara = collection && (collection.includes('patara') || collection === 'patara_oszman' || collection === 'patara_magyar');

  // Keep the avatar inside the app content area with configurable placement.
  const getAvatarPositionClass = () => {
    switch (characterPosition) {
      case 'left':
        return 'left-4';
      case 'center':
        return 'left-1/2 -translate-x-1/2';
      case 'right':
      default:
        return 'right-4';
    }
  };

  return (
    <>
      {/* Patara Navbar - only show for patara stories */}
      {isPatara && (
        <ThemeProvider story="patara">
          <PataraNavbar currentLanguage={language} />
        </ThemeProvider>
      )}

      <div 
        className={`${isPatara ? 'min-h-[calc(100vh-64px)]' : 'min-h-screen'} flex items-start justify-center p-4 ${isPatara ? '' : 'bg-pri'} relative`}
      >
        {/* Character Avatar - Top Right */}
        {characterImage && (
          <button
            onClick={handleCharacterClick}
            className={`absolute top-26 ${getAvatarPositionClass()} w-24 h-24 md:w-28 md:h-28 rounded-2xl overflow-hidden border-4 border-amber-400 hover:border-amber-600 transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 group bg-white z-30`}
            title={`${language === 'hu' ? 'Kattints ide' : language === 'de' ? 'Hier klicken' : 'Click here'} - ${characterName}`}
          >
            <Image
              src={`/images/characters/${characterImage}`}
              alt={characterName}
              width={112}
              height={112}
              className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-200"
              onError={(e) => {
                console.error('Character avatar loading error:', e.target.src);
                e.target.style.display = 'none';
              }}
            />
            {/* Click indicator */}
            <div className="absolute inset-0 bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
              <span className="text-white text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              </span>
            </div>
          </button>
        )}
        
        <div className="max-w-6xl w-full">
          <div className="px-4 py-8 md:p-12 relative">
            {/* Scene Title */}
            {title && (
              <div className="text-center mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-sec mb-4">
                  {title}
                </h1>
                <div className="w-24 h-1 bg-amber-600 mx-auto rounded-full"></div>
              </div>
            )}

            {/* Character Interaction Layout */}
            <div className="flex justify-center pt-20">
              {/* Character Dialogue - Simplified */}
              <div className="flex-1 max-w-4xl">
                  {/* Character Text/Dialogue */}
                  {text && (
                    <div className="prose prose-lg max-w-none">
                      <div className="text-[1.2rem] md:text-[1.35rem] text-stone-700 leading-relaxed font-semibold space-y-4">
                        {text.split('\n\n').map((paragraph, index) => (
                          <p key={index} className="text-left">
                            {formatText(paragraph)}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

              </div>
            </div>

            {/* Decorative Element */}
            <div className="text-center mt-8 mb-6">
              <div className="inline-flex items-center justify-center">
                <DecorativeSymbol collection={collection} className="text-amber-600 h-6 w-6" />
              </div>
            </div>

            {/* Continue Button */}
            <div className="text-center">
              {canGoForward ? (
                <Link
                  href={`/${language}/${collection}/${data.order + 1}`}
                  className="px-8 py-4 bg-succ text-white rounded-xl hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm text-lg"
                >
                  {nav.next || 'Tovább →'}
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="px-8 py-4 bg-stone-300 text-stone-600 rounded-xl cursor-not-allowed text-lg"
                >
                  {nav.next || 'Tovább →'}
                </button>
              )}
            </div>

            {!canGoForward && (
              <div className="text-center mt-2 mb-2">
                <p className="inline-block rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-800">
                  {language === 'hu'
                    ? 'A továbblépéshez válaszd ki a helyes tárgyat a tarisznyából.'
                    : language === 'de'
                      ? 'Um fortzufahren, wähle den richtigen Gegenstand aus der Tasche.'
                      : 'To continue, choose the correct item from the bag.'}
                </p>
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
              />
            </div>

            {/* Inventory Overlay */}
            {hasInventory && (
              <Inventory
                inventory={data.inventory}
                inventoryItems={inventoryItems}
                language={language}
                position="fixed"
                onValidationChange={setInventorySolved}
              />
            )}
          </div>
        </div>
      </div>

      {/* Character Profile Sidebar */}
      <CharacterProfile
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        character={characterData || data.character}
        language={language}
      />
    </>
  );
}