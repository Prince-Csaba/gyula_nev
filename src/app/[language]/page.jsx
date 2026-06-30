'use client';

import Link from 'next/link';
import { use, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../../contexts/ThemeContext';
import IntroAnimation from '../../components/universal/IntroAnimation';

const FORCE_SHOW_INSTALL_PROMPT = true;
const SHOW_INSTALL_FLYER = false;

// Static translations for the patara homepage
const translations = {
  hu: {
    mainTitle: "TATAI PATARA",
    year: "1597",
    brandSubtitle: "Past Compass",
    description1: "Üdvözlünk a Tatai Patara történelmi rendezvényen!",
    description2: "Navigálj az alábbi lehetőségek között:",
    programs: "Programok",
    programsDesc: "A rendezvény hivatalos programjai. Jelöld meg kedvenceidet, hogy ne maradj le semmiről.",
    programsAction: "Programok megtekintése ▶",
    map: "Térkép", 
    mapDesc: "Teljes interaktív térkép a rendezvényről",
    mapAction: "Térkép megnyitása ▶",
    characters: "Szereplők",
    charactersDesc: "Találkozz a reenactorokkal, akik életre keltik a múltat.",
    charactersAction: "Karakterek megtekintése ▶",
    game: "Kaland",
    gameDesc: "Kincskereső játék -  légy részese a történetnek a múltiránytű segítségével.",
    gameAction: "Játék indítása ▶",
    installTitle: "Telepítés ajánlott",
    installDesc: "Telepítsd alkalmazásként a gyorsabb, teljes képernyős élményért.",
    installFallback: "Ha nincs telepítés gomb: Safari megosztás → Hozzáadás a Főképernyőhöz.",
    installAction: "Telepítés",
    laterAction: "Később",
    comingSoon: "Hamarosan elérhető...",
    footer: "Múltiránytű | Tatai Patara 1597",
    hobbyNote1: "Ez egy hobbi projekt, amelyet a hodoltsagkora.hu csapata készített a résztvevők és saját maga szórakoztatására.",
    hobbyNote2: "A hibákért elnézést kérünk, ez az első nagyobb szabású projektünk.",
    campNote: "Keressen minket bátran Tata Várának Seymenjei táborában.",
    instagramAria: "Past Compass Instagram",
    ottomanInstagramAria: "hammudtheottoman Instagram"
  },
  en: {
    mainTitle: "TATAI PATARA",
    year: "1597",
    brandSubtitle: "Past Compass",
    description1: "Welcome to the Tatai Patara historical event!",
    description2: "Navigate through the following options:",
    programs: "Programs",
    programsDesc: "Official event programs. Mark your favorites so you don't miss anything.",
    programsAction: "View Programs ▶",
    map: "Map",
    mapDesc: "Complete interactive map of the event, including all reenactor camps.",
    mapAction: "Open Map ▶", 
    characters: "Characters",
    charactersDesc: "Meet the reenactors who bring history back to life.",
    charactersAction: "View Characters ▶",
    game: "Adventure", 
    gameDesc: "Treasure hunt game - become part of the story with the pastcompass.",
    gameAction: "Start Game ▶",
    installTitle: "Install recommended",
    installDesc: "Install as an app for a faster full-screen experience.",
    installFallback: "If no install button appears: browser Share menu → Add to Home Screen.",
    installAction: "Install",
    laterAction: "Later",
    comingSoon: "Coming soon...",
    footer: "Past Compass | Tatai Patara 1597",
    hobbyNote1: "This is a hobby project created by the hodoltsagkora.hu team for the entertainment of participants and ourselves.",
    hobbyNote2: "We apologize for any errors; this is our first larger-scale project.",
    campNote: "Feel free to find us at the Seymen camp of Tata Castle.",
    instagramAria: "Past Compass Instagram",
    ottomanInstagramAria: "hammudtheottoman Instagram"
  },
  de: {
    mainTitle: "TATAI PATARA",
    year: "1597", 
    brandSubtitle: "Past Compass",
    description1: "Willkommen zur historischen Veranstaltung Tatai Patara!",
    description2: "Navigieren Sie durch die folgenden Optionen:",
    programs: "Programs",
    programsDesc: "Offizielle Veranstaltungsprogramme. Markieren Sie Ihre Favoriten, damit Sie nichts verpassen.",
    programsAction: "Programme anzeigen ▶",
    map: "Map",
    mapDesc: "Vollständige interaktive Karte der Veranstaltung, einschließlich aller Lagerstätten.",
    mapAction: "Karte öffnen ▶",
    characters: "Characters",
    charactersDesc: "Treffen Sie die Darsteller, die Geschichte zum Leben erwecken.",
    charactersAction: "Charaktere anzeigen ▶",
    game: "Adventure",
    gameDesc: "Schatzsuche-Spiel - werden Sie Teil der Geschichte mit dem magischen Kompass.",
    gameAction: "Spiel starten ▶",
    installTitle: "Installation empfohlen",
    installDesc: "Als App installieren für ein schnelleres Vollbild-Erlebnis.",
    installFallback: "Falls kein Installieren-Button erscheint: Browser-Menü Teilen → Zum Home-Bildschirm.",
    installAction: "Installieren",
    laterAction: "Später",
    comingSoon: "Bald verfügbar...",
    footer: "Past Compass | Tatai Patara 1597",
    hobbyNote1: "Dies ist ein Hobbyprojekt, das vom Team von hodoltsagkora.hu zur Unterhaltung der Teilnehmenden und von uns selbst erstellt wurde.",
    hobbyNote2: "Wir bitten um Entschuldigung für eventuelle Fehler; dies ist unser erstes größeres Projekt.",
    campNote: "Besuchen Sie uns gern im Seymen-Lager der Burg Tata.",
    instagramAria: "Past Compass Instagram",
    ottomanInstagramAria: "hammudtheottoman Instagram"
  }
};

export default function LanguageAwareHome({ params }) {
  const { language } = use(params);
  const theme = useTheme();
  const [introCompleted, setIntroCompleted] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  
  // Get translations for current language, fallback to Hungarian
  const t = translations[language] || translations.hu;

  const handleIntroComplete = () => {
    setIntroCompleted(true);
  };

  useEffect(() => {
    if (!SHOW_INSTALL_FLYER) {
      return;
    }

    const dismissedKey = 'pwa_install_prompt_dismissed';
    const isDismissed = localStorage.getItem(dismissedKey) === '1';
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    if (isStandalone) {
      return;
    }

    if (FORCE_SHOW_INSTALL_PROMPT) {
      setShowInstallPrompt(true);
    }

    if (isDismissed && !FORCE_SHOW_INSTALL_PROMPT) {
      return;
    }

    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
      setShowInstallPrompt(true);
    };

    const handleAppInstalled = () => {
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
      localStorage.removeItem(dismissedKey);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      window.alert(t.installFallback);
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      setShowInstallPrompt(false);
    }

    setDeferredPrompt(null);
  };

  const handleInstallDismiss = () => {
    if (!FORCE_SHOW_INSTALL_PROMPT) {
      localStorage.setItem('pwa_install_prompt_dismissed', '1');
    }
    setShowInstallPrompt(false);
  };

  const hasNativeInstallPrompt = Boolean(deferredPrompt);

  return (
    <>
      {/* Intro Animation */}
      {!introCompleted && (
        <IntroAnimation onComplete={handleIntroComplete} />
      )}
      
      {/* Main Page Content */}
      <AnimatePresence>
        {introCompleted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="min-h-screen flex items-center justify-center p-4"
            style={{ backgroundColor: '#F6F1E7' }}
          >
      <div className="max-w-4xl w-full">
        <div 
          className="backdrop-blur-lg rounded-2xl p-8 md:p-12 text-center"
          style={{ 
            backgroundColor: `${theme.primaryColor}20` // 20% opacity
          }}
        >

          {/* Brand Subtitle - Smaller */}
          <p 
            className="text-[1.35rem] md:text-[1.6rem] mb-6 opacity-75"
            style={{ color: theme.secondaryColor }}
          >
            {t.brandSubtitle}
          </p>

          {/* Compass Image - Circular */}
          <div className="flex justify-center mb-8">
            <div 
              className="w-70 h-70 rounded-full border-4 overflow-hidden shadow-2xl hover:scale-105 transition-transform duration-300"
              style={{ 
                borderColor: theme.accentColor,
                boxShadow: `0 0 30px ${theme.accentColor}40`
              }}
            >
              <img 
                src="/assets/compass_portrait.png" 
                alt="Past Compass"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          
          {/* Main Title - Event First */}
          <h1 
            className="text-5xl md:text-7xl font-bold mb-2"
            style={{ color: theme.textPrimary }}
          >
            {t.mainTitle}
          </h1>
          <h1 
            className="text-4xl md:text-6xl font-bold mb-6"
            style={{ color: theme.accentColor }}
          >
            {t.year}
          </h1>
          
          {/* Hero Description */}
          <div 
            className="text-[1.35rem] md:text-[1.6rem] mb-8 space-y-4"
            style={{ color: theme.textPrimary }}
          >
            <p>
              {t.description1}
            </p>
            
            <p style={{ color: theme.secondaryColor }}>
              {t.description2}
            </p>
          </div>

          {/* Menu Options */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Programs */}
            <a
              href="https://tataipataraprogramok.hu/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-card rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group block text-left"
              style={{ borderColor: '#7D1F16', borderWidth: '3px', borderStyle: 'solid' }}
            >
              <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">
                {t.programs}
              </h3>
              <p className="text-muted-foreground text-[1.2rem] md:text-[1.3rem] mb-4 leading-relaxed">
                {t.programsDesc}
              </p>
              <div className="text-primary font-medium text-[1.15rem] md:text-[1.25rem] hover:text-accent transition-colors flex items-center gap-1">
                {t.programsAction}
              </div>
            </a>
            
            {/* Map */}
            <a
              href="https://tataipatara.eventigo.hu/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-card rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group block text-left"
              style={{ borderColor: '#7D1F16', borderWidth: '3px', borderStyle: 'solid' }}
            >
              <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">
                {t.map}
              </h3>
              <p className="text-muted-foreground text-[1.2rem] md:text-[1.3rem] mb-4 leading-relaxed">
                {t.mapDesc}
              </p>
              <div className="text-primary font-medium text-[1.15rem] md:text-[1.25rem] hover:text-accent transition-colors flex items-center gap-1">
                {t.mapAction}
              </div>
            </a>
            
            {/* Characters */}
            <Link
              href={`/${language}/characters`}
              className="bg-card rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group block text-left"
              style={{ borderColor: '#7D1F16', borderWidth: '3px', borderStyle: 'solid' }}
            >
              <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">
                {t.characters}
              </h3>
              <p className="text-muted-foreground text-[1.2rem] md:text-[1.3rem] mb-4 leading-relaxed">
                {t.charactersDesc}
              </p>
              <div className="text-primary font-medium text-[1.15rem] md:text-[1.25rem] hover:text-accent transition-colors flex items-center gap-1">
                {t.charactersAction}
              </div>
            </Link>
            
            {/* Game */}
            <Link
              href={`/${language}/kaland`}
              className="bg-card rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group block text-left"
              style={{ borderColor: '#7D1F16', borderWidth: '3px', borderStyle: 'solid' }}
            >
              <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">
                {t.game}
              </h3>
              <p className="text-muted-foreground text-[1.2rem] md:text-[1.3rem] mb-4 leading-relaxed">
                {t.gameDesc}
              </p>
              <div className="text-primary font-medium text-[1.15rem] md:text-[1.25rem] hover:text-accent transition-colors flex items-center gap-1">
                {t.gameAction}
              </div>
            </Link>
          </div>

          {/* Additional Info */}
          <div 
            className="text-[1.05rem] md:text-[1.15rem]"
            style={{ color: theme.secondaryColor }}
          >
            {t.footer}
          </div>

          <div
            className="mt-4 space-y-2 text-[1rem] md:text-[1.1rem]"
            style={{ color: theme.secondaryColor }}
          >
            <p>{t.hobbyNote1}</p>
            <p>{t.hobbyNote2}</p>
            <p>{t.campNote}</p>
            <div className="flex items-center justify-center gap-2">
              <a
                href="https://www.instagram.com/hammudtheottoman/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.ottomanInstagramAria}
                title={t.ottomanInstagramAria}
                className="inline-flex items-center justify-center rounded-full p-2 hover:opacity-80"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <path d="M7.75 2h8.5A5.756 5.756 0 0 1 22 7.75v8.5A5.756 5.756 0 0 1 16.25 22h-8.5A5.756 5.756 0 0 1 2 16.25v-8.5A5.756 5.756 0 0 1 7.75 2Zm0 1.8A3.955 3.955 0 0 0 3.8 7.75v8.5c0 2.18 1.77 3.95 3.95 3.95h8.5c2.18 0 3.95-1.77 3.95-3.95v-8.5c0-2.18-1.77-3.95-3.95-3.95h-8.5Zm8.95 1.45a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/pastcompass/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.instagramAria}
                title={t.instagramAria}
                className="inline-flex items-center justify-center rounded-full p-2 hover:opacity-80"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <path d="M7.75 2h8.5A5.756 5.756 0 0 1 22 7.75v8.5A5.756 5.756 0 0 1 16.25 22h-8.5A5.756 5.756 0 0 1 2 16.25v-8.5A5.756 5.756 0 0 1 7.75 2Zm0 1.8A3.955 3.955 0 0 0 3.8 7.75v8.5c0 2.18 1.77 3.95 3.95 3.95h8.5c2.18 0 3.95-1.77 3.95-3.95v-8.5c0-2.18-1.77-3.95-3.95-3.95h-8.5Zm8.95 1.45a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
          </motion.div>
        )}
      </AnimatePresence>

      {SHOW_INSTALL_FLYER && introCompleted && showInstallPrompt && (
        <div className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-amber-700 bg-[#F6F1E7] p-4 shadow-md">
          <p className="text-sm font-semibold text-stone-900">{t.installTitle}</p>
          <p className="mt-1 text-sm text-stone-700">{t.installDesc}</p>
          {!hasNativeInstallPrompt && (
            <p className="mt-1 text-xs text-stone-600">{t.installFallback}</p>
          )}
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={handleInstallDismiss}
              className="rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
            >
              {t.laterAction}
            </button>
            <button
              type="button"
              onClick={handleInstallClick}
              className="rounded-md bg-[#7D1F16] px-3 py-1.5 text-sm text-white hover:opacity-90"
            >
              {t.installAction}
            </button>
          </div>
        </div>
      )}
    </>
  );
}