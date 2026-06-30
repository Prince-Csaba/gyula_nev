'use client';

import Link from 'next/link';
import { useState, useRef } from 'react';
import StoryBox from '../subcomps/StoryBox';
import PageNavigation from './PageNavigation';
import PataraNavbar from '../PataraNavbar';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { useTranslations } from '../../hooks/useTranslations';

export default function Voice({ data }) {
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav, ui } = useTranslations(data);
  
  // Extract content using the helper function
  const title = getText('title') || 'Titkos Hangüzenet';
  const buttontext = getText('buttontext') || 'Tovább';
  const text = getText('text');
  const explanation = getText('explanation');
  const rawAudioSource = data.audio || data.voice || '';
  const audioSource = rawAudioSource
    ? rawAudioSource.startsWith('/audio/')
      ? rawAudioSource
      : `/audio/${rawAudioSource}`
    : '';
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const audioRef = useRef(null);

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
      setHasPlayed(true);
    }
  };

  const handleAudioEnd = () => {
    setIsPlaying(false);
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

      {/* Description */}
      {text && (
        <div className="text-sec p-6 mb-8">
          <p className="text-lg md:text-xl leading-relaxed text-center font-semibold">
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

      {/* Audio Player - Even Smaller Play Button in Center */}
      <div className="text-center mb-8">
        <div className="inline-block bg-gradient-to-br bg-succ p-4 rounded-full shadow-2xl">
          <button
            onClick={togglePlayback}
            className="w-16 h-16 rounded-full flex items-center justify-center hover:bg-opacity-30 transition-all duration-300"
          >
            {isPlaying ? (
              <div className="flex gap-1">
                <div className="w-2 h-6 bg-white rounded"></div>
                <div className="w-2 h-6 bg-white rounded"></div>
              </div>
            ) : (
              <div className="w-0 h-0 border-l-[12px] border-l-white border-t-[9px] border-t-transparent border-b-[9px] border-b-transparent ml-1"></div>
            )}
          </button>
        </div>

        {/* Status Text */}
        <div className="mt-6">
          <p className="text-lg font-medium">
            {isPlaying ? '🎧 Lejátszás folyamatban...' : (explanation || 'Kattints a lejátszáshoz')}
          </p>
        </div>
      </div>

      {/* Audio Element */}
      {audioSource && (
        <audio
          ref={audioRef}
          onEnded={handleAudioEnd}
          onPause={() => setIsPlaying(false)}
          preload="metadata"
        >
          <source src={audioSource} type="audio/mpeg" />
          <source src={audioSource} type="audio/mp4" />
          <source src={audioSource} type="audio/m4a" />
          <source src={audioSource} type="audio/aac" />
          Your browser does not support the audio element.
        </audio>
      )}

      {!audioSource && (
        <div className="bg-red-900 bg-opacity-50 p-4 rounded-lg border border-red-700 mb-8">
          <p className="text-red-300 text-center">
            ⚠️ Hangfájl nem található. Ellenőrizd az audio vagy voice mezőt a Firebase-ben.
          </p>
        </div>
      )}

      {/* Continue Button */}
      <div className="text-center mb-8">
        {hasPlayed || !audioSource ? (
          <Link
            href={`/${language}/${collection}/${data.order + 1}`}
            className="inline-block px-8 py-4 bg-succ text-white rounded-xl hover:opacity-80 transition-all duration-200 text-lg font-semibold"
          >
            {buttontext}
          </Link>
        ) : (
          ""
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
          
          </div>
        </div>
      </div>
    </>
  );
}
