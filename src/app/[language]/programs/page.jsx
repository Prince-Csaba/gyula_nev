'use client';

import Link from 'next/link';
import { use, useState, useEffect } from 'react';
import { useNotifications } from '../../../hooks/useNotifications';
import { useFavorites } from '../../../hooks/useFavorites';
import { usePrograms } from '../../../hooks/usePrograms';
import { useTheme } from '../../../contexts/ThemeContext';

// Static translations for the programs page
const translations = {
  hu: {
    title: "Programok",
    subtitle: "Tatai Patara - Történelmi Fesztivál", 
    description: "Fedezd fel a háromnapos fesztivál során zajló különleges programokat és eseményeket!",
    backButton: "← Vissza a főoldalra",
    scheduleTitle: "Program ütemterv",
    timeLabel: "Időpont",
    eventLabel: "Esemény",
    locationLabel: "Helyszín",
    detailsLabel: "Részletek",
    favoriteAdd: "Kedvencekhez",
    favoriteRemove: "Eltávolítás kedvencekből",
    favoritesCount: "Kedvencek száma",
    loginToSave: "Jelentkezz be, hogy mentést tartalmazó!",
    // Filters
    filterByDay: "Szűrés nap szerint",
    filterByCategory: "Szűrés kategória szerint",
    allDays: "Minden nap",
    friday: "Péntek",
    saturday: "Szombat", 
    sunday: "Vasárnap",
    allCategories: "Minden kategória",
    combat: "Harc",
    culture: "Kultúra", 
    family: "Család",
    militaryTech: "Katonai technika",
    // Days dates
    fridayDate: "Június 6.",
    saturdayDate: "Június 7.",
    sundayDate: "Június 8."
  },
  en: {
    title: "Programs",
    subtitle: "Tatai Patara - Historical Festival",
    description: "Discover the special programs and events taking place during the three-day festival!",
    backButton: "← Back to main page",
    scheduleTitle: "Program Schedule",
    timeLabel: "Time",
    eventLabel: "Event",
    locationLabel: "Location",
    detailsLabel: "Details",
    favoriteAdd: "Add to Favorites",
    favoriteRemove: "Remove from Favorites",
    favoritesCount: "Favorites Count",
    loginToSave: "Login to save permanently!",
    // Filters
    filterByDay: "Filter by day",
    filterByCategory: "Filter by category",
    allDays: "All days",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday", 
    allCategories: "All categories",
    combat: "Combat",
    culture: "Culture",
    family: "Family",
    militaryTech: "Military Tech",
    // Days dates
    fridayDate: "June 6th",
    saturdayDate: "June 7th",
    sundayDate: "June 8th"
  },
  de: {
    title: "Programme",
    subtitle: "Tatai Patara - Historisches Festival",
    description: "Entdecken Sie die besonderen Programme und Veranstaltungen des dreitägigen Festivals!",
    backButton: "← Zurück zur Hauptseite",
    scheduleTitle: "Programm Zeitplan",
    timeLabel: "Zeit",
    eventLabel: "Veranstaltung",
    locationLabel: "Ort",
    detailsLabel: "Details",
    favoriteAdd: "Zu Favoriten hinzufügen",
    favoriteRemove: "Aus Favoriten entfernen",
    favoritesCount: "Anzahl Favoriten",
    loginToSave: "Anmelden, um dauerhaft zu speichern!",
    // Filters
    filterByDay: "Nach Tag filtern",
    filterByCategory: "Nach Kategorie filtern",
    allDays: "Alle Tage",
    friday: "Freitag",
    saturday: "Samstag",
    sunday: "Sonntag",
    allCategories: "Alle Kategorien", 
    combat: "Kampf",
    culture: "Kultur",
    family: "Familie",
    militaryTech: "Militärtechnik",
    // Days dates
    fridayDate: "6. Juni",
    saturdayDate: "7. Juni",
    sundayDate: "8. Juni"
  }
};

export default function ProgramsPage({ params }) {
  const { language } = use(params);
  const theme = useTheme();
  
  // Filter states
  const [selectedDay, setSelectedDay] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Hooks
  const { 
    programs,
    locations,
    loading: programsLoading,
    error: programsError,
    availableDays,
    availableCategories,
    getLocationById,
    getCurrentDay,
    getCategoryIcon,
    getCategoryColor
  } = usePrograms(selectedDay, selectedCategory);
  
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const { 
    permission, 
    isSupported, 
    isMobile,
    requestPermission, 
    scheduleAllPrograms, 
    sendTestNotification 
  } = useNotifications();
  const { 
    isFavorited, 
    toggleFavorite, 
    getFavoritesCount,
    loading: favoritesLoading 
  } = useFavorites('patara');
  
  // Get translations for current language, fallback to Hungarian
  const t = translations[language] || translations.hu;

  // Set default day on mount
  useEffect(() => {
    if (selectedDay === 'all') {
      const currentDay = getCurrentDay();
      setSelectedDay(currentDay);
    }
  }, []);

  useEffect(() => {
    // Check if notifications were previously enabled
    const savedState = localStorage.getItem('notificationsEnabled');
    if (savedState === 'true' && permission === 'granted') {
      setNotificationsEnabled(true);
    }
  }, [permission]);

  const handleEnableNotifications = async () => {
    console.log('Attempting to enable notifications...');
    console.log('Current permission:', permission);
    console.log('Is supported:', isSupported);
    
    try {
      const granted = await requestPermission();
      console.log('Permission granted:', granted);
      
      if (granted) {
        setNotificationsEnabled(true);
        localStorage.setItem('notificationsEnabled', 'true');
        scheduleAllPrograms(displayPrograms, language);
        
        // Show success notification
        setTimeout(() => {
          console.log('Sending test notification...');
          sendTestNotification();
        }, 10000);
      }
    } catch (error) {
      console.error('Error in handleEnableNotifications:', error);
    }
  };

  // Fallback programs data in case database is empty
  const fallbackPrograms = [
    {
      id: "fallback_1",
      title: {
        hu: "Próba program - Várai kapu ostroma",
        en: "Test Program - Castle Gate Siege",
        de: "Testprogramm - Burgtor Belagerung"
      },
      description: {
        hu: "Történelmi csatajelenet bemutatása",
        en: "Historical battle scene demonstration",
        de: "Historische Kampfszene Demonstration"
      },
      day: "friday",
      date: "2026-06-06",
      startTime: "10:00",
      endTime: "11:30",
      category: "combat",
      locationId: "main_castle_gate",
      time: "10:00"
    }
  ];

  // Use programs from database, fallback to static data if empty
  const displayPrograms = programs.length > 0 ? programs : fallbackPrograms;

  // Helper function to get location name
  const getLocationName = (locationId) => {
    if (!locationId) return "Helyszín nincs megadva";

    const location = getLocationById(locationId);
    if (location && location.name) {
      return location.name[language] || location.name.hu || location.name.en || "Ismeretlen helyszín";
    }

    // Fallback for old static data or missing location
    return locationId || "Ismeretlen helyszín";
  };

  // Helper function to format program for display
  const formatProgramForDisplay = (program) => {
    return {
      ...program,
      time: program.startTime || program.time || '00:00',
      name: program.title || program.name || { hu: 'Névtelen program', en: 'Unnamed program', de: 'Unbenanntes Programm' },
      location: program.locationId
        ? { [language]: getLocationName(program.locationId) }
        : (program.location || { hu: 'Helyszín nincs megadva', en: 'Location not specified', de: 'Standort nicht angegeben' })
    };
  };

  const categoryChipStyle = (active) => (
    active
      ? { backgroundColor: 'var(--copper)', color: '#ffffff', borderColor: 'var(--copper)' }
      : undefined
  );

  return (
    <div className="min-h-screen p-4" style={{ backgroundColor: 'var(--background)' }}>
      <div className="max-w-5xl mx-auto">
        {/* Title */}
        <div className="text-center py-8">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-1">
            {t.title}
          </h1>
          <div className="flex items-center justify-center gap-3 text-muted-foreground text-sm">
            <span className="hidden sm:block h-px w-14 bg-card-border"></span>
            <span>Tatai Patara 1597</span>
            <span className="hidden sm:block h-px w-14 bg-card-border"></span>
          </div>
        </div>

        {/* Day and Category Filters */}
        <div className="">
          {/* Day Filter */}
          <div className="mb-6">
            <div className="flex justify-center">
              <div className="flex gap-2 border-none rounded-xl border border-card-border flex-wrap justify-center">
              <button
                onClick={() => setSelectedDay('all')}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedDay === 'all' 
                    ? 'bg-copper text-white'
                    : 'bg-card border border-card-border text-muted-foreground hover:border-copper hover:text-copper'
                }`}
                style={categoryChipStyle(selectedDay === 'all')}
              >
                {t.allDays}
              </button>
              <button
                onClick={() => setSelectedDay('friday')}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedDay === 'friday' 
                    ? 'bg-copper text-white'
                    : 'bg-card border border-card-border text-muted-foreground hover:border-copper hover:text-copper'
                }`}
                style={categoryChipStyle(selectedDay === 'friday')}
              >
                {t.friday}
              </button>
              <button
                onClick={() => setSelectedDay('saturday')}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedDay === 'saturday' 
                    ? 'bg-copper text-white'
                    : 'bg-card border border-card-border text-muted-foreground hover:border-copper hover:text-copper'
                }`}
                style={categoryChipStyle(selectedDay === 'saturday')}
              >
                {t.saturday}
              </button>
              <button
                onClick={() => setSelectedDay('sunday')}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedDay === 'sunday' 
                    ? 'bg-copper text-white'
                    : 'bg-card border border-card-border text-muted-foreground hover:border-copper hover:text-copper'
                }`}
                style={categoryChipStyle(selectedDay === 'sunday')}
              >
                {t.sunday}
              </button>
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="h-px w-16 bg-copper"></span>
              <span className="text-sm font-semibold text-foreground">Kategóriák/Cathegories</span>
              <span className="h-px w-16 bg-copper"></span>
            </div>
            <div className="flex gap-2 pb-2 justify-start justify-center flex-wrap">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-2 text-sm whitespace-nowrap transition-colors ${
                  selectedCategory === 'all' 
                    ? 'text-copper font-bold'
                    : 'text-muted-foreground font-medium hover:text-copper'
                }`}
              >
                {t.allCategories}
              </button>
              <button
                onClick={() => setSelectedCategory('combat')}
                className={`px-3 py-2 text-sm whitespace-nowrap transition-colors ${
                  selectedCategory === 'combat' 
                    ? 'text-copper font-bold'
                    : 'text-muted-foreground font-medium hover:text-copper'
                }`}
              >
                {getCategoryIcon('combat')} {t.combat}
              </button>
              <button
                onClick={() => setSelectedCategory('culture')}
                className={`px-3 py-2 text-sm whitespace-nowrap transition-colors ${
                  selectedCategory === 'culture' 
                    ? 'text-copper font-bold'
                    : 'text-muted-foreground font-medium hover:text-copper'
                }`}
              >
                {getCategoryIcon('culture')} {t.culture}
              </button>
              <button
                onClick={() => setSelectedCategory('family')}
                className={`px-3 py-2 text-sm whitespace-nowrap transition-colors ${
                  selectedCategory === 'family' 
                    ? 'text-copper font-bold'
                    : 'text-muted-foreground font-medium hover:text-copper'
                }`}
              >
                {getCategoryIcon('family')} {t.family}
              </button>
              <button
                onClick={() => setSelectedCategory('military-tech')}
                className={`px-3 py-2 text-sm whitespace-nowrap transition-colors ${
                  selectedCategory === 'military-tech' 
                    ? 'text-copper font-bold'
                    : 'text-muted-foreground font-medium hover:text-copper'
                }`}
              >
                {getCategoryIcon('military-tech')} {t.militaryTech}
              </button>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div 
          className="backdrop-blur-lg rounded-2xl shadow-xl p-6 border mb-6"
          style={{ 
            backgroundColor: `${theme.primaryColor}20`,
            borderColor: theme.accentColor
          }}
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-4 md:mb-0">
              <h3 
                className="font-semibold text-lg mb-2"
                style={{ color: theme.textPrimary }}
              >
                🔔 Program Emlékeztetők / Program Reminders
              </h3>
              <p 
                className="text-sm"
                style={{ color: theme.secondaryColor }}
              >
                {notificationsEnabled 
                  ? "✅ Értesítések bekapcsolva - 10 perccel a programok előtt kapsz emlékeztetőt"
                  : `Kapcsold be az értesítéseket, hogy emlékeztetőt kapj a programokról${isMobile ? ' (mobil eszközön)' : ''}`
                }
              </p>
            </div>
            
            <div className="flex gap-3">
              {!notificationsEnabled ? (
                <button
                  onClick={handleEnableNotifications}
                  disabled={!isSupported}
                  className="px-6 py-3 text-white rounded-xl hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold shadow-lg hover:shadow-xl text-sm md:text-base"
                  style={{ backgroundColor: theme.successColor }}
                >
                  {isSupported ? "🔔 Értesítések Engedélyezése" : "❌ Nem támogatott"}
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      console.log('Test notification button clicked');
                      sendTestNotification();
                    }}
                    className="px-4 py-2 text-white rounded-lg hover:opacity-80 transition-all duration-200 text-sm font-medium"
                    style={{ backgroundColor: theme.accentColor }}
                  >
                    🧪 Teszt Értesítés
                  </button>
                  <button
                    onClick={() => {
                      setNotificationsEnabled(false);
                      localStorage.setItem('notificationsEnabled', 'false');
                    }}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-200 text-sm font-medium"
                  >
                    🔕 Kikapcsolás
                  </button>
                </div>
              )}
            </div>
          </div>
          
          {/* Notification Status */}
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div 
              className="rounded-lg p-3 text-center"
              style={{ backgroundColor: `${theme.accentColor}20` }}
            >
              <div className="text-lg mb-1">{isSupported ? "✅" : "❌"}</div>
              <div 
                className="text-xs font-medium"
                style={{ color: theme.textPrimary }}
              >
                {isMobile ? "Mobil támogatás" : "Támogatott"}
              </div>
            </div>
            <div 
              className="rounded-lg p-3 text-center"
              style={{ backgroundColor: `${theme.accentColor}20` }}
            >
              <div className="text-lg mb-1">
                {permission === 'granted' ? "🔔" : permission === 'denied' ? "🔕" : "❓"}
              </div>
              <div 
                className="text-xs font-medium"
                style={{ color: theme.textPrimary }}
              >
                {isMobile ? "Mobil engedély" : "Engedély"}
              </div>
            </div>
            <div 
              className="rounded-lg p-3 text-center"
              style={{ backgroundColor: `${theme.accentColor}20` }}
            >
              <div className="text-lg mb-1">{notificationsEnabled ? "🟢" : "🔴"}</div>
              <div 
                className="text-xs font-medium"
                style={{ color: theme.textPrimary }}
              >
                Állapot
              </div>
            </div>
          </div>

          {/* Mobile-specific help */}
          {isMobile && (
            <div 
              className="mt-4 p-3 rounded-lg border"
              style={{ 
                backgroundColor: `${theme.accentColor}10`,
                borderColor: theme.accentColor,
                color: theme.textPrimary
              }}
            >
              <div className="text-sm">
                <strong>📱 Mobil tippek:</strong>
                <br />• HTTPS szükséges a notifikációkhoz
                <br />• Néhány böngészőben meg kell érinteni az "Engedélyezés" gombot
                <br />• Ellenőrizd a böngésző beállításaiban a notifikációs jogokat
              </div>
            </div>
          )}
        </div>

        {/* Programs Schedule */}
        <div className="">
            {programsLoading ? (
              <div className="text-center py-8">
                <div 
                  className="text-lg"
                  style={{ color: theme.textPrimary }}
                >
                  📡 Programok betöltése...
                </div>
              </div>
            ) : displayPrograms.length === 0 ? (
              <div className="text-center py-8">
                <div 
                  className="text-lg mb-2"
                  style={{ color: theme.textPrimary }}
                >
                  📭 Nincsenek programok
                </div>
                <div 
                  className="text-sm"
                  style={{ color: theme.secondaryColor }}
                >
                  Próbálj meg másik napot vagy kategóriát választani.
                </div>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {displayPrograms.map((program) => {
                  const formattedProgram = formatProgramForDisplay(program);
                  return (
                    <div 
                      key={program.id} 
                      className="bg-card border border-card-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3 gap-3">
                        <span className="bg-copper text-white text-sm font-medium px-3 py-1 rounded-md">
                          {formattedProgram.time}
                        </span>

                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleFavorite(`program_${program.id}`);
                          }}
                          className={`relative z-10 pointer-events-auto cursor-pointer transition-colors ${
                            isFavorited(`program_${program.id}`)
                              ? 'text-terracotta'
                              : 'text-muted hover:text-terracotta'
                          }`}
                          title={isFavorited(`program_${program.id}`) ? t.favoriteRemove : t.favoriteAdd}
                          aria-label={isFavorited(`program_${program.id}`) ? t.favoriteRemove : t.favoriteAdd}
                        >
                          {isFavorited(`program_${program.id}`) ? '❤️' : '🤍'}
                        </button>
                      </div>

                      <h4 className="font-serif text-lg font-semibold text-foreground mb-1">
                        {typeof formattedProgram.name === 'string'
                          ? formattedProgram.name
                          : (formattedProgram.name?.[language] || formattedProgram.name?.hu || formattedProgram.name || 'Névtelen program')
                        }
                      </h4>

                      <p className="text-muted-foreground text-sm flex items-center gap-1 mb-2">
                        📍 {typeof formattedProgram.location === 'string'
                          ? formattedProgram.location
                          : (formattedProgram.location?.[language] || formattedProgram.location?.hu || 'Helyszín nincs megadva')
                        }
                      </p>

                      <p className="text-muted-foreground text-sm leading-relaxed mb-3">
                        {program.description?.[language] || program.description?.hu || program.description || 'Leírás nem elérhető'}
                      </p>

                      <div className="flex items-center justify-between gap-3 pt-1">
                        <span className="bg-parchment text-copper text-xs font-medium px-2 py-1 rounded-full">
                          {(program.category || 'general').toUpperCase()}
                        </span>

                        {program.featured && (
                          <span className="text-xs font-medium text-primary">⭐ Featured</span>
                        )}

                        {isFavorited(`program_${program.id}`) && (
                          <span className="text-xs font-medium px-2 py-1 rounded bg-red-100 text-red-800">
                            💝 Kedvenc
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
        </div>

        {/* Program Statistics */}
        <div className="mt-6 flex items-center justify-center gap-6 text-sm md:text-base">
          <div className="font-semibold text-foreground">
            {displayPrograms.length} Program
          </div>
          <div className="h-6 w-px bg-card-border"></div>
          <div className="font-semibold text-foreground">
            {getFavoritesCount()} Kedvenc
          </div>
        </div>
      </div>
    </div>
  );
}