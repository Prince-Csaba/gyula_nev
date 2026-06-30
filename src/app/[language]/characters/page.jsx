'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { useTheme } from '../../../contexts/ThemeContext';
import { useCharacters } from '../../../contexts/CharacterContext';

// Static translations for the characters page
const translations = {
  hu: {
    title: "A Rendezvény Szereplői",
    subtitle: "A Tatai Patara táborainak szereplői", 
    description: "Ismerd meg a rendezvény világát életre keltő szereplőket és történeteiket.",
    fictionalNotice: "Fontos: az itt olvasható szereplők nagy része kitalált személy, a történeteket a nézők szórakoztatására alkottuk meg.",
    backButton: "← Vissza a főoldalra",
    categories: {
      hungarian: { name: "Magyar Csapatok", color: "#dc2626", bgColor: "#fee2e2", icon: "🛡️" },
      ottoman: { name: "Oszmán Erők", color: "#16a34a", bgColor: "#dcfce7", icon: "⚔️" },
      western: { name: "Nyugati Oldal", color: "#2563eb", bgColor: "#dbeafe", icon: "🏛️" }
    },
    readMore: "Bővebben →",
    readLess: "← Kevesebbet",
    role: "Szerep",
    period: "Időszak",
    location: "Helyszín",
    legend: {
      title: "Jelmagyarázat",
      historical: "📜 Történelmi személy",
      fictional: "✨ Fiktív karakter"
    }
  },
  en: {
    title: "Event Characters",
    subtitle: "Characters of the Tatai Patara camps",
    description: "Meet the characters who bring the event world to life and discover their stories.",
    fictionalNotice: "Important: most characters presented here are fictional, and these stories were created to entertain the audience.",
    backButton: "← Back to main page",
    categories: {
      hungarian: { name: "Hungarian Defenders", color: "#dc2626", bgColor: "#fee2e2", icon: "🛡️" },
      ottoman: { name: "Ottoman Forces", color: "#16a34a", bgColor: "#dcfce7", icon: "⚔️" },
      western: { name: "Western Envoys", color: "#2563eb", bgColor: "#dbeafe", icon: "🏛️" }
    },
    readMore: "Read More →",
    readLess: "← Read Less", 
    role: "Role",
    period: "Period",
    location: "Location",
    legend: {
      title: "Legend",
      historical: "📜 Historical figure",
      fictional: "✨ Fictional character"
    }
  },
  de: {
    title: "Figuren der Veranstaltung",
    subtitle: "Figuren aus den Lagern der Tatai Patara",
    description: "Lernen Sie die Figuren kennen, die die Veranstaltungswelt zum Leben erwecken, und entdecken Sie ihre Geschichten.",
    fictionalNotice: "Wichtig: Ein Großteil der hier dargestellten Figuren ist fiktiv; die Geschichten wurden zur Unterhaltung des Publikums entwickelt.",
    backButton: "← Zurück zur Hauptseite",
    categories: {
      hungarian: { name: "Ungarische Verteidiger", color: "#dc2626", bgColor: "#fee2e2", icon: "🛡️" },
      ottoman: { name: "Osmanische Streitkräfte", color: "#16a34a", bgColor: "#dcfce7", icon: "⚔️" },
      western: { name: "Westliche Gesandte", color: "#2563eb", bgColor: "#dbeafe", icon: "🏛️" }
    },
    readMore: "Mehr lesen →",
    readLess: "← Weniger lesen",
    role: "Rolle", 
    period: "Zeitraum",
    location: "Ort",
    legend: {
      title: "Legende",
      historical: "📜 Historische Figur",
      fictional: "✨ Fiktiver Charakter"
    }
  }
};

export default function CharactersPage({ params }) {
  const { language } = use(params);
  console.log('🎭 CharactersPage: Starting component with language:', language);
  
  const theme = useTheme();
  console.log('🎭 CharactersPage: Theme loaded:', theme);
  
  const { 
    loading, 
    error, 
    characters,
    getGroupedCharacters, 
    isCacheValid,
    loadCharacters 
  } = useCharacters();
  
  console.log('🎭 CharactersPage: Context data received:', {
    loading,
    error: error?.message,
    charactersCount: Object.keys(characters || {}).length,
    isCacheValid
  });
  
  const [expandedCharacter, setExpandedCharacter] = useState(null);

  const resolveLocalizedText = (value, fallback = '') => {
    if (typeof value === 'string' || typeof value === 'number') {
      return String(value);
    }

    if (value && typeof value === 'object') {
      return value[language] || value.hu || value.en || value.de || Object.values(value)[0] || fallback;
    }

    return fallback;
  };

  const getCharacterImageSrc = (imageValue) => {
    if (!imageValue || typeof imageValue !== 'string') {
      return null;
    }

    if (imageValue.startsWith('http://') || imageValue.startsWith('https://') || imageValue.startsWith('/')) {
      return imageValue;
    }

    return `/images/characters/${imageValue}`;
  };

  // Get translations for current language, fallback to Hungarian
  const t = translations[language] || translations.hu;
  
  // Get grouped characters from context
  const groupedCharacters = getGroupedCharacters();
  console.log('🎭 CharactersPage: Grouped characters received:', groupedCharacters);
  
  // Count total characters for debugging
  const totalCharacters = groupedCharacters.hungarian.length + groupedCharacters.ottoman.length + groupedCharacters.western.length;
  console.log('🎭 CharactersPage: Total characters to display:', totalCharacters);

  // Debug logging - remove later
  console.log('Characters Debug:', {
    loading,
    error,
    charactersCount: Object.keys(characters || {}).length,
    groupedCharacters: groupedCharacters,
    isCacheValid
  });

  const toggleCharacter = (characterId) => {
    console.log('🎭 CharactersPage: Toggling character:', characterId);
    setExpandedCharacter(expandedCharacter === characterId ? null : characterId);
  };

  // Loading state - fixed condition
  if (loading && groupedCharacters.hungarian.length === 0) {
    console.log('🎭 CharactersPage: Showing loading state');
    return (
      <div 
        className="min-h-screen p-4 flex items-center justify-center"
        style={{ background: theme.gradient }}
      >
        <div 
          className="backdrop-blur-lg rounded-2xl shadow-xl p-8 border text-center"
          style={{ 
            backgroundColor: `${theme.primaryColor}20`,
            borderColor: theme.accentColor
          }}
        >
          <div className="animate-spin w-16 h-16 border-4 border-t-transparent rounded-full mx-auto mb-4" 
               style={{ borderColor: theme.accentColor, borderTopColor: 'transparent' }}></div>
          <h2 className="text-xl font-bold" style={{ color: theme.textPrimary }}>
            Loading Characters...
          </h2>
          <p style={{ color: theme.secondaryColor }}>
            {isCacheValid ? 'Loading from cache...' : 'Fetching from database...'}
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    console.log('🎭 CharactersPage: Showing error state:', error);
    return (
      <div 
        className="min-h-screen p-4 flex items-center justify-center"
        style={{ background: theme.gradient }}
      >
        <div 
          className="backdrop-blur-lg rounded-2xl shadow-xl p-8 border text-center"
          style={{ 
            backgroundColor: `${theme.primaryColor}20`,
            borderColor: '#dc2626'
          }}
        >
          <h2 className="text-xl font-bold mb-4" style={{ color: '#dc2626' }}>
            ❌ Error Loading Characters
          </h2>
          <p style={{ color: theme.secondaryColor }}>
            {error.message || 'Something went wrong. Please try refreshing the page.'}
          </p>
          <button 
            onClick={() => loadCharacters(true)}
            className="mt-4 px-4 py-2 rounded-lg text-white hover:opacity-80"
            style={{ backgroundColor: theme.accentColor }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const CharacterCard = ({ character, category }) => {
    console.log('🎭 CharacterCard: Rendering character:', character?.name, 'category:', category);
    const isExpanded = expandedCharacter === character.id;
    const categoryInfo = t.categories[category];
    
    if (!character) {
      console.log('❌ CharacterCard: No character data provided');
      return null;
    }

    const characterName = resolveLocalizedText(character.name, 'Ismeretlen karakter');
    const characterRole = resolveLocalizedText(character.role, 'N/A');
    const characterTitle = resolveLocalizedText(character.title, '');
    const characterHeadline = characterTitle || characterRole;
    const characterShortDescription = resolveLocalizedText(
      character.shortDescription || character.bio || character.description,
      ''
    );
    const characterFullDescription = resolveLocalizedText(
      character.fullDescription || character.background || character.bio,
      'No description available'
    );
    const characterImage = getCharacterImageSrc(character.image);
    const hasHistoricalFlag = typeof character.historical === 'boolean';
    
    console.log('🎭 CharacterCard: Character data:', {
      id: character.id,
      name: characterName,
      category: character.category,
      hasImage: !!characterImage,
      hasRole: !!characterRole,
      hasDescription: !!characterShortDescription
    });

    return (
      <div 
        className={`backdrop-blur-lg rounded-2xl shadow-xl border-2 transition-all duration-300 ${isExpanded ? 'ring-2' : ''} hover:shadow-2xl`}
        style={{ 
          backgroundColor: `${theme.primaryColor}20`,
          borderColor: categoryInfo.color,  
          ringColor: isExpanded ? categoryInfo.color : 'transparent'
        }}
      >
        {/* Character Header */}
        <div 
          className="p-6 border-b-2 cursor-pointer hover:opacity-80 transition-opacity"
          style={{ 
            backgroundColor: categoryInfo.bgColor,
            borderBottomColor: categoryInfo.color 
          }}
          onClick={() => toggleCharacter(character.id)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Character Portrait */}
              <div 
                className="w-16 h-16 min-w-16 min-h-16 rounded-full border-4 shadow-lg overflow-hidden shrink-0"
                style={{ borderColor: categoryInfo.color }}
              >
                {characterImage ? (
                  <img 
                    src={characterImage} 
                    alt={characterName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback to initials if image fails to load
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                {/* Fallback initials */}
                <div 
                  className="w-full h-full rounded-full flex items-center justify-center text-2xl font-bold text-white"
                  style={{ 
                    backgroundColor: categoryInfo.color,
                      display: characterImage ? 'none' : 'flex'
                  }}
                >
                  {characterName
                    .split(' ')
                    .filter(Boolean)
                    .map((n) => n[0])
                    .join('')}
                </div>
              </div>
              
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <h3 
                    className="font-bold text-[1.35rem] md:text-[1.5rem]" 
                    style={{ color: theme.textPrimary }}
                  >
                    {characterName}
                  </h3>
                </div>
                <p 
                  className="font-semibold text-[1.2rem] md:text-[1.35rem]" 
                  style={{ color: categoryInfo.color }}
                >
                  {characterHeadline}
                </p>
              </div>
            </div>
            
            <div className="flex flex-col items-end space-y-2">
              <button
                className="text-[1.2rem] md:text-[1.35rem] font-semibold hover:underline transition-all"
                style={{ color: categoryInfo.color }}
              >
                {isExpanded ? t.readLess : t.readMore}
              </button>
            </div>
          </div>
        </div>

        {/* Expanded Character Details */}
        {isExpanded && (
          <div className="p-6 space-y-4">
            {/* Character Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="p-1">
                <div 
                  className="font-bold text-[1.3rem] md:text-[1.45rem]"
                  style={{ color: theme.textPrimary }}
                >
                  {characterRole}
                </div>
              </div>
            </div>

            {/* Full Description */}
            <div className="text-[1.3rem] md:text-[1.45rem] font-semibold leading-relaxed" style={{ color: theme.secondaryColor }}>
              {characterFullDescription}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div 
      className="min-h-screen p-4"
      style={{ backgroundColor: '#F6F1E7' }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div 
          className="backdrop-blur-lg rounded-2xl shadow-xl p-6 md:p-8 border mb-8"
          style={{ 
            backgroundColor: `${theme.primaryColor}20`,
            borderColor: theme.accentColor
          }}
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-4 md:mb-0">
              <h1 
                className="text-3xl md:text-4xl font-bold mb-2"
                style={{ color: theme.textPrimary }}
              >
                {t.title}
              </h1>
              <h2 
                className="text-xl md:text-2xl mb-2"
                style={{ color: theme.secondaryColor }}
              >
                {t.subtitle}
              </h2>
              <p 
                className="text-[1.2rem] md:text-[1.35rem]"
                style={{ color: theme.secondaryColor }}
              >
                {t.description}
              </p>
              <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
                <p className="text-[1.05rem] md:text-[1.15rem] font-semibold text-amber-900">
                  {t.fictionalNotice}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Characters by Category */}
        <div className="space-y-12">
          {/* Hungarian Characters */}
          <section>
            {(() => {
              console.log('🎭 Rendering Hungarian section, characters:', groupedCharacters.hungarian.length);
              return null;
            })()}
            <div 
              className="flex items-center mb-6 p-4 rounded-xl"
              style={{ backgroundColor: `${t.categories.hungarian.color}20` }}
            >
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center text-2xl text-white mr-4"
                style={{ backgroundColor: t.categories.hungarian.color }}
              >
                {t.categories.hungarian.icon}
              </div>
              <h2 
                className="text-2xl md:text-3xl font-bold"
                style={{ color: theme.textPrimary }}
              >
                {t.categories.hungarian.name} ({groupedCharacters.hungarian.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {groupedCharacters.hungarian.map((character, index) => {
                console.log('🎭 Rendering Hungarian character #' + index + ':', character?.name);
                return (
                  <CharacterCard 
                    key={character?.id || index} 
                    character={character} 
                    category="hungarian"
                  />
                );
              })}
              {groupedCharacters.hungarian.length === 0 && (
                <div className="col-span-2 text-center p-8 text-gray-500">
                  No Hungarian characters found
                </div>
              )}
            </div>
          </section>

          {/* Ottoman Characters */}
          <section>
            {(() => {
              console.log('🎭 Rendering Ottoman section, characters:', groupedCharacters.ottoman.length);
              return null;
            })()}
            <div 
              className="flex items-center mb-6 p-4 rounded-xl"
              style={{ backgroundColor: `${t.categories.ottoman.color}20` }}
            >
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center text-2xl text-white mr-4"
                style={{ backgroundColor: t.categories.ottoman.color }}
              >
                {t.categories.ottoman.icon}
              </div>
              <h2 
                className="text-2xl md:text-3xl font-bold"
                style={{ color: theme.textPrimary }}
              >
                {t.categories.ottoman.name} ({groupedCharacters.ottoman.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {groupedCharacters.ottoman.map((character, index) => {
                console.log('🎭 Rendering Ottoman character #' + index + ':', character?.name);
                return (
                  <CharacterCard 
                    key={character?.id || index} 
                    character={character} 
                    category="ottoman"
                  />
                );
              })}
              {groupedCharacters.ottoman.length === 0 && (
                <div className="col-span-2 text-center p-8 text-gray-500">
                  No Ottoman characters found
                </div>
              )}
            </div>
          </section>

          {/* Western Characters */}
          <section>
            {(() => {
              console.log('🎭 Rendering Western section, characters:', groupedCharacters.western.length);
              return null;
            })()}
            <div 
              className="flex items-center mb-6 p-4 rounded-xl"
              style={{ backgroundColor: `${t.categories.western.color}20` }}
            >
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center text-2xl text-white mr-4"
                style={{ backgroundColor: t.categories.western.color }}
              >
                {t.categories.western.icon}
              </div>
              <h2 
                className="text-2xl md:text-3xl font-bold"
                style={{ color: theme.textPrimary }}
              >
                {t.categories.western.name} ({groupedCharacters.western.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {groupedCharacters.western.map((character, index) => {
                console.log('🎭 Rendering Western character #' + index + ':', character?.name);
                return (
                  <CharacterCard 
                    key={character?.id || index} 
                    character={character} 
                    category="western"
                  />
                );
              })}
              {groupedCharacters.western.length === 0 && (
                <div className="col-span-2 text-center p-8 text-gray-500">
                  No Western characters found
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}