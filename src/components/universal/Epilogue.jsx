'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import StoryBox from '../subcomps/StoryBox';
import PataraNavbar from '../PataraNavbar';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { useTranslatedContent } from '../../contexts/LanguageContext';
import { useCommonTranslations } from '../../translations/common';

export default function Epilogue({ data }) {
  // Get language from URL params
  const params = useParams();
  const language = params?.language || 'hu';
  
  // Detect which story collection we're in based on URL
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  const collection = pathname.includes('/areopolis/') ? 'areopolis' : 
                    pathname.includes('/patara_magyar/') ? 'patara_magyar' :
                    pathname.includes('/patara_oszman/') ? 'patara_oszman' :
                    pathname.includes('/kaland') ? 'patara' :
                    'corvinus';
  
  // Use translation hooks to get localized content
  const translatedContent = useTranslatedContent(data, language);
  const { nav, ui, epilogue } = useCommonTranslations(language);
  
  // Ensure we get strings, not objects
  const title = typeof translatedContent.title === 'string' ? translatedContent.title : translatedContent.title?.[language] || data.title || epilogue.defaultTitle;
  const text = typeof translatedContent.text === 'string' ? translatedContent.text : translatedContent.text?.[language] || data.text || '';
  const explanation = typeof translatedContent.explanation === 'string' ? translatedContent.explanation : translatedContent.explanation?.[language] || data.explanation || '';
  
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
      
      <div 
        className={`${isPatara ? 'min-h-[calc(100vh-64px)]' : 'min-h-screen'} flex items-start justify-center p-4 ${isPatara ? '' : 'bg-pri'}`}
      >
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
      
      {/* Final Story Text */}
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

      {/* Thank You Message */}
{/*       {data.explanation && (
        <div className="bg-sec bg-opacity-10 p-8 rounded-xl mb-8 border border-sec border-opacity-20">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-sec mb-6">
              Köszönjük!
            </h2>
            <p className="text-sec leading-relaxed text-lg">
              {data.explanation}
            </p>
          </div>
        </div>
      )} */}

      {/* Contact & Social Links */}
      <div className="grid grid-cols-1 gap-6 mb-8">
        
        {/* Website */}
        {data.website && (
          <a
            href={data.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center p-6 rounded-xl border border-sec border-opacity-20 hover:shadow-lg transition-all duration-200 group"
          >
            <div className="w-12 h-12 bg-sec rounded-full flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9" />
              </svg>
            </div>
            <div>
              <h3 className="text-sec font-semibold">{epilogue.website}</h3>
              <p className="text-gray-600 text-sm">Hodoltságkora.hu</p>
            </div>
          </a>
        )}

        {/* Email */}
        {data.email && (
          <a
            href={`mailto:${data.email}`}
            className="flex items-center p-6 bg-white rounded-xl border border-sec border-opacity-20 hover:shadow-lg transition-all duration-200 group"
          >
            <div className="w-12 h-12 bg-sec rounded-full flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sec font-semibold">{epilogue.email}</h3>
              <p className="text-gray-600 text-sm">{data.email}</p>
            </div>
          </a>
        )}

        {/* Facebook */}
        {data.facebook && (
          <a
            href={`https://${data.facebook}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center p-6 bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </div>
            <div>
              <h3 className="text-gray-800 font-semibold">Facebook</h3>
              <p className="text-gray-600 text-sm">Messenger</p>
            </div>
          </a>
        )}

        {/* Instagram */}
        {data.instagramm && (
          <a
            href={`https://instagram.com/${data.instagramm.replace('@', '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center p-6 bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-600 rounded-full flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </div>
            <div>
              <h3 className="text-gray-800 font-semibold">Instagram</h3>
              <p className="text-gray-600 text-sm">{data.instagramm}</p>
            </div>
          </a>
        )}

      </div>

      {/* Historical Note */}
{/*       <div className="bg-white p-6 rounded-xl mb-8 border border-gray-200 shadow-sm">
        <div className="text-center">
          <h3 className="text-xl font-semibold text-gray-800 mb-3">
            ⚔️ Megelevenik a történelem,
          </h3>
          <p className="text-gray-700 mb-4">
            Kerecsényi László kapitány és vitéz védőinek hősiessége örökké emlékezetes marad. Két hónapig tartó ostrom során sem adták fel a várat, aminek a védelmére felesküdtek. Ez és még sok más történet kerül elmesélésre ezen a hétvégén.
          </p>
          <p className="text-gray-700 mb-4">
            Élvezd meg a múlt hangulatát a Gyulai Végvári Napokon, ahol a történelem valóban megelevenedik!
          </p>
          <a
            href="https://gyulaivarosnapokhivatalos.hu/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-6 py-3 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-all duration-200 font-semibold"
          >
            🎭 Gyulai Végvári Napok hivatalos oldala
          </a>
        </div>
      </div> */}

      {/* Final Actions */}
      <div className="text-center mb-8">
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href={`/${language}`}
            className="inline-block px-8 py-4 button-pri text-white rounded-xl hover:bg-opacity-90 transition-all duration-200 text-lg font-semibold"
          >
            🏠 {epilogue.backToHome}
          </Link>
          <Link
            href={`/${language}/${collection}/1`}
            className="inline-block px-8 py-4 bg-succ text-white rounded-xl hover:bg-opacity-90 transition-all duration-200 text-lg font-semibold"
          >
            🔄 {epilogue.restartGame}
          </Link>
        </div>
      </div>
      
      {/* Page Info */}
      <div className="text-center">
        <div className="text-sec">
          <span className="text-sm">{nav.page} {data.order} - {epilogue.end}</span>
        </div>
      </div>
      
          </div>
        </div>
      </div>
    </>
  );
}
