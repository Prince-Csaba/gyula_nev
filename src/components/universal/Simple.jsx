'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import StoryBox from '../subcomps/StoryBox';
import PageNavigation from './PageNavigation';
import { useTranslations } from '../../hooks/useTranslations';
import { useDifficulty } from '../../contexts/DifficultyContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import PataraNavbar from '../PataraNavbar';

export default function Simple({ data }) {
  // State for managing which additional stories are expanded
  const [expandedStories, setExpandedStories] = useState({});

  // Get difficulty setting
  const { difficulty } = useDifficulty();

  // Function to toggle story expansion
  const toggleStory = (storyKey) => {
    setExpandedStories(prev => ({
      ...prev,
      [storyKey]: !prev[storyKey]
    }));
  };
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav, ui } = useTranslations(data);

  // Extract content using the helper function
  const title = getText('title');
  const text = getText('text');
  const buttontext = getText('buttontext');
  const additionalstories = data.additionalstories;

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

      {/* Layered Content Indicator, can be removed */}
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

      {/* Secondary Text, do we even have this? */}
      {data.text2 && (
        <div className="textbox-pri">
          <p className="text-[1.2rem] md:text-[1.35rem] text-pri leading-relaxed font-semibold">
            {data.text2}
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

      {/* Video component - render if video field exists */}
      {data.video1 && (
        <div className="mb-8">
          <div className="bg-pri p-8 rounded-xl border border-sec border-opacity-30">
            <div className="flex items-start mb-4">
              <div className="text-4xl mr-4 text-succ">🎥</div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-sec mb-4">
                  {typeof data.videotitle === 'string' ? data.videotitle : data.videotitle?.[language] || 'Video'}
                </h2>
              </div>
            </div>
            <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
              <iframe
                src={(() => {
                  const videoContent = typeof data.video1 === 'string' ? data.video1 : data.video1?.[language] || '';
                  const videoId = videoContent.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)?.[1];
                  return videoId ? `https://www.youtube.com/embed/${videoId}` : videoContent;
                })()}
                title="Video"
                className="absolute top-0 left-0 w-full h-full rounded-lg"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              ></iframe>
            </div>
          </div>
        </div>
      )}

      {/* Additional Stories using expandable StoryBox - only show in 'extra' difficulty */}
      {difficulty === 'extra' && additionalstories && Object.keys(additionalstories).length > 0 && (
        <div className="mb-8">
          {Object.entries(additionalstories).map(([storyKey, storyData]) => {
            // Get content for current language
            const content = storyData?.[language];

            // Skip if no content for current language or content is empty
            if (!content || content.trim() === '') {
              return null;
            }

            // Handle HTML entries (like poems)
            if (storyKey.toLowerCase().includes('html')) {
              const isExpanded = expandedStories[storyKey];
              const poemTitle = language === 'en' ? 'Poem' : language === 'de' ? 'Gedicht' : 'Vers';

              return (
                <div key={storyKey} className="mb-6">
                  <div className="bg-pri p-8 rounded-xl border border-sec border-opacity-30">
                    {/* Clickable Header */}
                    <div
                      className="flex items-center justify-between cursor-pointer hover:opacity-80 transition-all duration-200 mb-4"
                      onClick={() => toggleStory(storyKey)}
                    >
                      <div className="flex items-center">
                        <div className="text-4xl mr-4 text-succ">📜</div>
                        <h2 className="text-2xl font-bold text-sec">{poemTitle}</h2>
                      </div>
                      <div className={`text-sec transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>

                    {/* Expandable Content */}
                    {isExpanded && (
                      <>
                        <div
                          className="prose prose-lg max-w-none text-sec"
                          dangerouslySetInnerHTML={{ __html: content }}
                        />
                        {/* Source attribution */}
                        {storyData?.source && (
                          <div className="mt-6">
                            <p className="text-sm text-sec opacity-70 text-center">
                              Source: {storyData.source}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            }

            // Handle video entries
            if (storyKey.toLowerCase().includes('video')) {
              // Convert YouTube URL to embed URL if needed
              let videoUrl = content;
              const videoId = content.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)?.[1];
              if (videoId) {
                videoUrl = `https://www.youtube.com/embed/${videoId}`;
              }

              const videoTitle = language === 'en' ? 'Video' : language === 'de' ? 'Video' : 'Videó';

              return (
                <div key={storyKey} className="mb-6">
                  <div className="bg-pri p-8 rounded-xl border border-sec border-opacity-30">
                    <div className="flex items-start mb-4">
                      <div className="text-4xl mr-4 text-succ">🎥</div>
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold text-sec mb-4">{videoTitle}</h2>
                      </div>
                    </div>
                    <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                      <iframe
                        src={videoUrl}
                        title="Video"
                        className="absolute top-0 left-0 w-full h-full rounded-lg"
                        allowFullScreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      ></iframe>
                    </div>
                  </div>
                </div>
              );
            }

            // Handle URL entries
            if (storyKey.toLowerCase().includes('url')) {
              return (
                <div key={storyKey} className="mb-6">
                  <div className="bg-pri p-8 rounded-xl border border-sec border-opacity-30">
                    <div className="flex items-start mb-4">
                      <div className="text-4xl mr-4 text-succ">🔗</div>
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold text-sec mb-4">
                          {language === 'hu' ? 'Külső hivatkozás' : language === 'de' ? 'Externer Link' : 'External Link'}
                        </h2>
                      </div>
                    </div>
                    <div className="text-center">
                      <a
                        href={content}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-6 py-3 bg-succ text-white rounded-xl hover:opacity-80 transition-all duration-200 text-lg font-semibold"
                      >
                        🔗 {language === 'hu' ? 'Link megnyitása' : language === 'de' ? 'Link öffnen' : 'Open Link'}
                        <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              );
            }

            // Handle regular story text entries (existing logic)
            const storyTitle = storyData?.title?.[language] || storyData?.title?.hu || `Story ${storyKey}`;
            const storyText = storyData?.text?.[language] || storyData?.text?.hu || storyData?.text || '';
            const isExpanded = expandedStories[storyKey];

            return (
              <div key={storyKey} className="mb-6">
                <div className="bg-pri p-8 rounded-xl border border-sec border-opacity-30">
                  {/* Clickable Header */}
                  <div
                    className="flex items-center justify-between cursor-pointer hover:opacity-80 transition-all duration-200 mb-4"
                    onClick={() => toggleStory(storyKey)}
                  >
                    <div className="flex items-center">
                      <div className="text-4xl mr-4 text-succ">📖</div>
                      <h2 className="text-2xl font-bold text-sec">{storyTitle}</h2>
                    </div>
                    <div className={`text-sec transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>

                  {/* Expandable Content */}
                  {isExpanded && (
                    <div className="prose prose-lg max-w-none">
                      <p className="text-sec leading-relaxed text-lg font-medium">
                        {storyText}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          }).filter(Boolean)}
        </div>
      )}

      {/* Continue Button */}
      <div className="text-center mb-8">
        <Link
          href={`/${language}/${collection}/${data.order + 1}`}
          className="inline-block px-8 py-4 bg-succ text-white rounded-xl hover:bg-opacity-90 transition-all duration-200 text-lg font-semibold"
        >
          {buttontext || nav.continue}
        </Link>
      </div>

      {/* Page Navigation */}
      <PageNavigation
        data={data}
        language={language}
        collection={collection}
        showPrevious={true}  // Simple component shows previous button
        showHome={true}
      />

          </div>
        </div>
      </div>
    </>
  );
}