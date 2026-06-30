'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useCommonTranslations } from '../translations/common';
import { useDifficulty } from '../contexts/DifficultyContext';
import { useAuth } from '../contexts/CentralAuthContext';

export default function Navbar({ currentLanguage = 'hu' }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { difficulty, setDifficulty } = useDifficulty();
  const { user, logout, isAdmin } = useAuth();
  
  // Get common translations
  const { nav, ui } = useCommonTranslations(currentLanguage);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isLanguageDropdownOpen && !event.target.closest('.language-dropdown')) {
        setIsLanguageDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isLanguageDropdownOpen]);

  // Detect current story from URL and get dynamic title
  const getCurrentStoryTitle = () => {
    if (pathname.includes('/corvinus')) {
      return nav.corvusTitle;
    } else if (pathname.includes('/areopolis')) {
      return nav.areopolisTitle;
    }
    // Default fallback for homepage or other pages
    return nav.brandShort; // "Castle Explorer"
  };

  // Get available languages based on current story
  const getAvailableLanguages = () => {
    if (pathname.includes('/corvinus')) {
      // Corvinus story: HU and EN available
      return [
        { code: 'hu', name: 'Magyar', flag: '🇭🇺', enabled: true },
        { code: 'en', name: 'English', flag: '🇬🇧', enabled: true }
      ];
    } else if (pathname.includes('/areopolis')) {
      // Areopolis story: HU, EN, and RO (but RO disabled for now)
      return [
        { code: 'hu', name: 'Magyar', flag: '🇭🇺', enabled: true },
        { code: 'en', name: 'English', flag: '🇬🇧', enabled: true },
        { code: 'ro', name: 'Română', flag: '🇷🇴', enabled: false }
      ];
    }
    // Default: HU and EN
    return [
      { code: 'hu', name: 'Magyar', flag: '🇭🇺', enabled: true },
      { code: 'en', name: 'English', flag: '🇬🇧', enabled: true }
    ];
  };

  const availableLanguages = getAvailableLanguages();

  // Function to get the path without language prefix
  const getPathWithoutLanguage = () => {
    if (pathname.startsWith('/hu/') || pathname.startsWith('/en/') || pathname.startsWith('/de/') || pathname.startsWith('/ro/')) {
      return pathname.substring(3); // Remove /xx/ prefix
    }
    return pathname === '/hu' || pathname === '/en' || pathname === '/de' || pathname === '/ro' ? '/' : pathname;
  };

  // Function to switch language
  const switchLanguage = (newLang) => {
    const pathWithoutLang = getPathWithoutLanguage();
    const newPath = `/${newLang}${pathWithoutLang}`;
    router.push(newPath);
  };

  return (
    <nav className="relative mt-4">
      {/* Gold colored line on top */}
      <div className="h-1 bg-gold"></div>
      
      {/* Main navbar */}
      <div className="bg-pri border-b border-gold border-opacity-60">
        <div className="px-1 sm:px-4">
          <div className="flex justify-between items-center h-16">
            
            {/* Logo/Brand */}
            <div className="flex-shrink-0">
              <Link href={`/${currentLanguage}`} className="text-sec text-xl font-bold hover:opacity-80 transition-opacity">
                {getCurrentStoryTitle()}
              </Link>
            </div>

            {/* Language Switcher & Mobile menu */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Language Switcher Dropdown */}
              <div className="relative language-dropdown">
                <button
                  onClick={() => setIsLanguageDropdownOpen(!isLanguageDropdownOpen)}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded bg-opacity-10 text-sec hover:bg-opacity-20 transition-colors"
                >
                  <span>{currentLanguage.toUpperCase()}</span>
                  <svg className={`w-4 h-4 transition-transform ${isLanguageDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {/* Dropdown Menu */}
                {isLanguageDropdownOpen && (
                  <div className="absolute right-0 top-full mt-1 bg-pri border border-sec border-opacity-20 rounded-lg shadow-lg z-50 min-w-[60px]">
                    <div className="py-1">
                      {availableLanguages.map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => {
                            if (lang.enabled) {
                              switchLanguage(lang.code);
                              setIsLanguageDropdownOpen(false);
                            }
                          }}
                          disabled={!lang.enabled}
                          className={`w-full text-center px-3 py-2 text-sm transition-all duration-200 ${
                            currentLanguage === lang.code 
                              ? 'bg-gold text-pri font-medium' 
                              : lang.enabled
                              ? 'text-sec hover:bg-gold hover:bg-opacity-20 hover:text-pri hover:font-medium hover:scale-105'
                              : 'text-sec text-opacity-40 cursor-not-allowed'
                          }`}
                          title={!lang.enabled ? 'Coming soon...' : ''}
                        >
                          {lang.code.toUpperCase()}
                          {!lang.enabled && (
                            <span className="ml-1 text-xs opacity-60">🔒</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-sec hover:opacity-80 inline-flex items-center justify-center p-2 rounded-md focus:outline-none transition-opacity"
              >
                <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                  {isMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8h16" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16h12" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Professional Sliding Menu */}
        {/* Backdrop overlay - positioned below navbar */}
        {isMenuOpen && (
          <div 
            className="absolute inset-x-0 bottom-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300"
            style={{ top: 'calc(0.25rem + 4rem)' }} // Account for h-1 gold line + h-16 navbar
            onClick={() => setIsMenuOpen(false)}
          />
        )}
        
        {/* Sliding menu panel - positioned below navbar */}
        <div className={`absolute right-0 bg-white shadow-2xl z-50 transition-all duration-300 ease-in-out min-h-screen ${
          isMenuOpen ? 'w-4/5' : 'w-0'
        } overflow-hidden`}
        style={{ 
          top: 'calc(0.25rem + 4rem)', // Position below full navbar (h-1 gold line + h-16 main navbar)
        }}>
          {/* Menu Content - No header needed since navbar is visible above */}
          <div className="p-6 h-full overflow-y-auto">
            {/* Navigation Links */}
            <div className="space-y-4 mb-8">
              <Link 
                href={`/${currentLanguage}`}
                className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200 group"
                onClick={() => setIsMenuOpen(false)}
              >
                <svg className="w-5 h-5 mr-3 text-gray-500 group-hover:text-pri" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span className="text-lg font-medium">{nav.home}</span>
              </Link>
              
              <Link 
                href={`/${currentLanguage}/corvinus`}
                className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200 group"
                onClick={() => setIsMenuOpen(false)}
              >
                <svg className="w-5 h-5 mr-3 text-gray-500 group-hover:text-pri" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
                <span className="text-lg font-medium">{nav.startAdventure}</span>
              </Link>
              
              <Link 
                href={`/${currentLanguage}/areopolis`}
                className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200 group"
                onClick={() => setIsMenuOpen(false)}
              >
                <svg className="w-5 h-5 mr-3 text-gray-500 group-hover:text-pri" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-lg font-medium">{nav.areopolis || 'Areopolis Kaland'}</span>
              </Link>
              
              <Link 
                href="/firebase" 
                className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200 group"
                onClick={() => setIsMenuOpen(false)}
              >
                <svg className="w-5 h-5 mr-3 text-gray-500 group-hover:text-pri" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-lg font-medium">{nav.admin}</span>
              </Link>
            </div>
            
            {/* Difficulty Toggle Section */}
            <div className="border-t border-gray-200 pt-6 mb-6">
              <h3 className="text-gray-600 text-sm font-medium mb-4 uppercase tracking-wider">Difficulty</h3>
              <div className="space-y-2">
                <button
                  onClick={() => setDifficulty('normal')}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors duration-200 ${
                    difficulty === 'normal'
                      ? 'bg-gold text-pri font-semibold' 
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-3 text-lg">📖</span>
                  <span className="text-lg">Normal</span>
                  {difficulty === 'normal' && (
                    <svg className="w-5 h-5 ml-auto text-pri" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
                
                <button
                  onClick={() => setDifficulty('extra')}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors duration-200 ${
                    difficulty === 'extra'
                      ? 'bg-gold text-pri font-semibold' 
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-3 text-lg">🎯</span>
                  <span className="text-lg">Extra</span>
                  {difficulty === 'extra' && (
                    <svg className="w-5 h-5 ml-auto text-pri" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            
            {/* Language Switcher Section */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-gray-600 text-sm font-medium mb-4 uppercase tracking-wider">{nav.language}</h3>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    switchLanguage('hu');
                    setIsMenuOpen(false);
                  }}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors duration-200 ${
                    currentLanguage === 'hu' 
                      ? 'bg-gold text-pri font-semibold' 
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-3 text-lg">🇭🇺</span>
                  <span className="text-lg">Magyar</span>
                  {currentLanguage === 'hu' && (
                    <svg className="w-5 h-5 ml-auto text-pri" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
                
                <button
                  onClick={() => {
                    switchLanguage('en');
                    setIsMenuOpen(false);
                  }}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors duration-200 ${
                    currentLanguage === 'en' 
                      ? 'bg-gold text-pri font-semibold' 
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-3 text-lg">🇬🇧</span>
                  <span className="text-lg">English</span>
                  {currentLanguage === 'en' && (
                    <svg className="w-5 h-5 ml-auto text-pri" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            
            {/* Authentication Section */}
            <div className="border-t border-gray-200 mt-8 pt-6">
              {user ? (
                <div className="space-y-4">
                  <div className="flex items-center px-4 py-3 bg-gray-50 rounded-lg">
                    {user.photoURL ? (
                      <img 
                        src={user.photoURL} 
                        alt={user.displayName || 'User'}
                        className="w-10 h-10 rounded-full mr-3 object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextElementSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div 
                      className={`w-10 h-10 rounded-full mr-3 bg-amber-500 text-white flex items-center justify-center font-semibold text-sm ${user.photoURL ? 'hidden' : 'flex'}`}
                    >
                      {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{user.displayName}</div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                      {isAdmin() && (
                        <div className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded mt-1 inline-block">
                          Admin
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {isAdmin() && (
                    <Link 
                      href="/admin"
                      className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200 group"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <svg className="w-5 h-5 mr-3 text-gray-500 group-hover:text-pri" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="text-lg font-medium">Admin Dashboard</span>
                    </Link>
                  )}
                  
                  <button
                    onClick={() => {
                      logout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200 group"
                  >
                    <svg className="w-5 h-5 mr-3 text-gray-500 group-hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    <span className="text-lg font-medium">Sign Out</span>
                  </button>
                </div>
              ) : (
                <Link 
                  href="/login"
                  className="w-full flex items-center px-4 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors duration-200 group"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  <span className="text-lg font-medium">Sign In</span>
                </Link>
              )}
            </div>
            
            {/* Footer Info */}
            <div className="border-t border-gray-200 mt-8 pt-6">
              <p className="text-gray-500 text-sm text-center">
                {nav.appName || 'Castle Explorer'}
              </p>
              <p className="text-gray-400 text-xs text-center mt-1">
                © 2025
              </p>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
