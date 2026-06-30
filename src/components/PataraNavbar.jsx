'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../contexts/CentralAuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useFavorites } from '../hooks/useFavorites';

// Static translations for the navbar
const translations = {
  hu: {
    programs: "Programok",
    map: "Térkép", 
    characters: "Karakterek",
    info: "Tájékoztató",
    game: "Játék",
    login: "Bejelentkezés",
    logout: "Kijelentkezés",
    adminDashboard: "Admin Kezelőfelület",
    favorites: "Kedvencek",
    profile: "Profil",
    language: "Nyelv",
    menu: "Menü",
    close: "Bezárás",
    brandTitle: "Past Compass",
    brandSubtitle: "Tatai Patara"
  },
  en: {
    programs: "Programs",
    map: "Map",
    characters: "Characters", 
    info: "Information",
    game: "Game",
    login: "Login",
    logout: "Logout",
    adminDashboard: "Admin Dashboard",
    favorites: "Favorites",
    profile: "Profile",
    language: "Language",
    menu: "Menu",
    close: "Close",
    brandTitle: "Past Compass", 
    brandSubtitle: "Tatai Patara"
  },
  de: {
    programs: "Programme",
    map: "Karte",
    characters: "Charaktere",
    info: "Hinweise",
    game: "Spiel", 
    login: "Anmelden",
    logout: "Abmelden",
    adminDashboard: "Admin Dashboard",
    favorites: "Favoriten",
    profile: "Profil",
    language: "Sprache",
    menu: "Menü",
    close: "Schließen",
    brandTitle: "Past Compass",
    brandSubtitle: "Tatai Patara"
  }
};

const languages = [
  { code: 'hu', name: 'Magyar' },
  { code: 'en', name: 'English' },
  { code: 'de', name: 'Deutsch' }
];

export default function PataraNavbar({ currentLanguage = 'hu' }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading, isAdmin } = useAuth();
  const theme = useTheme();
  const { getFavoritesCount } = useFavorites('patara');

  // Get translations for current language
  const t = translations[currentLanguage] || translations.hu;

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isLanguageDropdownOpen && !event.target.closest('.language-dropdown')) {
        setIsLanguageDropdownOpen(false);
      }
      if (isUserDropdownOpen && !event.target.closest('.user-dropdown')) {
        setIsUserDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isLanguageDropdownOpen, isUserDropdownOpen]);

  // Handle language change
  const changeLanguage = (newLanguage) => {
    const newPath = pathname.replace(`/${currentLanguage}`, `/${newLanguage}`);
    router.push(newPath);
    setIsLanguageDropdownOpen(false);
    setIsMenuOpen(false);
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await logout();
      setIsUserDropdownOpen(false);
      setIsMenuOpen(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Navigation items
  const navItems = [
    { 
      href: 'https://tataipataraprogramok.hu/', 
      label: t.programs, 
      isActive: false,
      isExternal: true
    },
    { 
      href: 'https://tataipatara.eventigo.hu/', 
      label: t.map, 
      isActive: false,
      isExternal: true
    },
    { 
      href: `/${currentLanguage}/characters`, 
      label: t.characters, 
      isActive: pathname.includes('/characters')
    },
    {
      href: `/${currentLanguage}/tajekoztato`,
      label: t.info,
      isActive: pathname.includes('/tajekoztato')
    },
    { 
      href: `/${currentLanguage}`, 
      label: t.game, 
      isActive: false // Game is separate from patara
    }
  ];

  return (
    <nav 
      className="sticky top-0 z-50 backdrop-blur-lg border-b shadow-lg"
      style={{ 
        backgroundColor: `${theme.primaryColor}95`, // 95% opacity
        borderBottomColor: `${theme.accentColor}50`
      }}
    >
      <div className="mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          
          {/* Brand/Logo */}
          <Link 
            href={`/${currentLanguage}/`}
            className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8">
              <img 
                src="/icon/favicon-32x32.png" 
                alt="Past Compass"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div 
                className="font-bold text-lg leading-tight"
                style={{ color: theme.textPrimary }}
              >
                {t.brandTitle}
              </div>
              <div 
                className="text-xs font-medium"
                style={{ color: theme.accentColor }}
              >
                {t.brandSubtitle}
              </div>
            </div>
          </Link>

          {/* Right Side - Language, User, Mobile Menu */}
          <div className="flex items-center space-x-2">
            
            {/* Language Dropdown */}
            <div className="relative language-dropdown">
              <button
                onClick={() => setIsLanguageDropdownOpen(!isLanguageDropdownOpen)}
                className="p-2 rounded-lg hover:opacity-80 transition-opacity flex items-center space-x-1"
                style={{ 
                  backgroundColor: `${theme.accentColor}20`,
                  color: theme.textPrimary
                }}
              >
                <span className="text-sm font-medium">{currentLanguage.toUpperCase()}</span>
              </button>
              
              {isLanguageDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-32 rounded-lg shadow-lg border z-50"
                  style={{ 
                    backgroundColor: theme.primaryColor,
                    borderColor: `${theme.accentColor}50`
                  }}
                >
                  <div className="py-1">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className={`block w-full text-left px-4 py-2 text-sm hover:opacity-80 transition-opacity ${
                          lang.code === currentLanguage ? 'font-bold' : ''
                        }`}
                        style={{ 
                          color: lang.code === currentLanguage ? theme.accentColor : theme.textPrimary
                        }}
                      >
                        {lang.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Dropdown or Login */}
            {!loading && (
              <div className="relative user-dropdown">
                {user ? (
                  <>
                    <button
                      onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                      className="flex items-center space-x-2 p-2 rounded-lg hover:opacity-80 transition-opacity"
                      style={{ 
                        backgroundColor: `${theme.accentColor}20`,
                        color: theme.textPrimary
                      }}
                    >
                      {user.photoURL ? (
                        <img 
                          src={user.photoURL} 
                          alt={user.displayName || t.profile}
                          className="w-6 h-6 rounded-full"
                        />
                      ) : (
                        <div 
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{ backgroundColor: theme.accentColor }}
                        >
                          {(user.displayName || user.email || 'U')[0].toUpperCase()}
                        </div>
                      )}
                      <span className="hidden sm:block text-sm font-medium">
                        {user.displayName || user.email?.split('@')[0]}
                      </span>
                    </button>

                    {isUserDropdownOpen && (
                      <div 
                        className="absolute right-0 mt-2 w-48 rounded-lg shadow-lg border z-50"
                        style={{ 
                          backgroundColor: theme.primaryColor,
                          borderColor: `${theme.accentColor}50`
                        }}
                      >
                        <div className="py-1">
                          <div 
                            className="px-4 py-2 text-sm border-b"
                            style={{ 
                              color: theme.secondaryColor,
                              borderBottomColor: `${theme.accentColor}30`
                            }}
                          >
                            {t.favorites}: {getFavoritesCount()}
                          </div>
                          <Link
                            href="/login"
                            className="block px-4 py-2 text-sm hover:opacity-80 transition-opacity"
                            style={{ color: theme.textPrimary }}
                            onClick={() => setIsUserDropdownOpen(false)}
                          >
                            {t.profile}
                          </Link>
                          {isAdmin() && (
                            <Link
                              href="/admin"
                              className="block px-4 py-2 text-sm hover:opacity-80 transition-opacity"
                              style={{ color: theme.textPrimary }}
                              onClick={() => setIsUserDropdownOpen(false)}
                            >
                              {t.adminDashboard}
                            </Link>
                          )}
                          <button
                            onClick={handleLogout}
                            className="block w-full text-left px-4 py-2 text-sm hover:opacity-80 transition-opacity"
                            style={{ color: theme.textPrimary }}
                          >
                            {t.logout}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  // Login option hidden for now.
                  null
                  // <Link
                  //   href="/login"
                  //   className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 hover:opacity-80"
                  //   style={{ 
                  //     backgroundColor: theme.accentColor,
                  //     color: 'white'
                  //   }}
                  // >
                  //   <span>🔐</span>
                  //   <span className="hidden sm:block">{t.login}</span>
                  // </Link>
                )}
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg hover:opacity-80 transition-opacity"
              style={{ 
                backgroundColor: `${theme.accentColor}20`,
                color: theme.textPrimary
              }}
            >
              <div className="w-5 h-5 flex flex-col justify-center space-y-1">
                <span className={`block h-0.5 w-full transition-all ${isMenuOpen ? 'rotate-45 translate-y-1' : ''}`} style={{ backgroundColor: theme.textPrimary }}></span>
                <span className={`block h-0.5 w-full transition-all ${isMenuOpen ? 'opacity-0' : ''}`} style={{ backgroundColor: theme.textPrimary }}></span>
                <span className={`block h-0.5 w-full transition-all ${isMenuOpen ? '-rotate-45 -translate-y-1' : ''}`} style={{ backgroundColor: theme.textPrimary }}></span>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div 
            className="border-t py-4"
            style={{ borderTopColor: `${theme.accentColor}30` }}
          >
            <div className="space-y-2">
              {navItems.map((item) => (
                item.isExternal ? (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMenuOpen(false)}
                    className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-3 ${
                      item.isActive ? 'shadow-md' : 'hover:opacity-80'
                    }`}
                    style={{ 
                      backgroundColor: item.isActive ? theme.accentColor : `${theme.accentColor}10`,
                      color: item.isActive ? 'white' : theme.textPrimary
                    }}
                  >
                    <span>{item.label}</span>
                  </a>
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-3 ${
                      item.isActive ? 'shadow-md' : 'hover:opacity-80'
                    }`}
                    style={{ 
                      backgroundColor: item.isActive ? theme.accentColor : `${theme.accentColor}10`,
                      color: item.isActive ? 'white' : theme.textPrimary
                    }}
                  >
                    <span>{item.label}</span>
                  </Link>
                )
              ))}
              
              {/* Admin Dashboard Link for Mobile */}
              {user && isAdmin() && (
                <Link
                  href="/admin"
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-3 hover:opacity-80"
                  style={{ 
                    backgroundColor: `${theme.accentColor}10`,
                    color: theme.textPrimary
                  }}
                >
                  <span>{t.adminDashboard}</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}