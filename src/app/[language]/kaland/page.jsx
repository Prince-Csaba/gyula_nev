'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../../../contexts/ThemeContext';

// Static translations for the story selector page
const translations = {
  hu: {
    mainTitle: "TATAI PATARA",
    year: "1597",
    brandSubtitle: "Past Compass",
    title: "Válassz Kalandot",
    description: "Mely történetet szeretnéd követni?",
    subtitle: "Két különböző nézőpontból ismerheted meg az 1597-es tatai csata történetét:",
    
    osmanStory: "Oszmán Történet",
    osmanDesc: "Kövesd az oszmán seregek útját és tapasztald meg a hódítók szemszögéből az eseményeket. Fedezd fel a keleti harci taktikákat és a török kultúrát.",
    osmanAction: "Oszmán Kaland ▶",
    
    magyarStory: "Magyar Történet", 
    magyarDesc: "Állj a védők oldalára és éld át a magyar hősök küzdelmét a hazájukért. Ismerd meg a keresztény lovagok tradicióit és értékeit.",
    magyarAction: "Magyar Kaland ▶",
    
    backButton: "← Vissza a főoldalra"
  },
  en: {
    mainTitle: "TATAI PATARA",
    year: "1597", 
    brandSubtitle: "Past Compass",
    title: "Choose Your Adventure",
    description: "Which story would you like to follow?",
    subtitle: "Experience the Battle of Tata 1597 from two different perspectives:",
    
    osmanStory: "Ottoman Story",
    osmanDesc: "Follow the path of the Ottoman armies and experience the events from the conquerors' perspective. Discover Eastern combat tactics and Turkish culture.",
    osmanAction: "Ottoman Adventure ▶",
    
    magyarStory: "Hungarian Story",
    magyarDesc: "Stand with the defenders and live through the Hungarian heroes' struggle for their homeland. Learn about Christian knights' traditions and values.",
    magyarAction: "Hungarian Adventure ▶",
    
    backButton: "← Back to homepage"
  },
  de: {
    mainTitle: "TATAI PATARA",
    year: "1597",
    brandSubtitle: "Past Compass", 
    title: "Wähle Dein Abenteuer",
    description: "Welche Geschichte möchtest du verfolgen?",
    subtitle: "Erlebe die Schlacht von Tata 1597 aus zwei verschiedenen Blickwinkeln:",
    
    osmanStory: "Osmanische Geschichte",
    osmanDesc: "Folge dem Weg der osmanischen Armeen und erlebe die Ereignisse aus der Sicht der Eroberer. Entdecke östliche Kampftaktiken und türkische Kultur.",
    osmanAction: "Osmanisches Abenteuer ▶",
    
    magyarStory: "Ungarische Geschichte",
    magyarDesc: "Stehe auf der Seite der Verteidiger und erlebe den Kampf der ungarischen Helden für ihre Heimat. Lerne die Traditionen und Werte christlicher Ritter kennen.",
    magyarAction: "Ungarisches Abenteuer ▶",
    
    backButton: "← Zurück zur Startseite"
  }
};

export default function StorySelector({ params }) {
  const { language } = use(params);
  const theme = useTheme();
  
  // Get translations for current language, fallback to Hungarian
  const t = translations[language] || translations.hu;

  return (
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
          {/* Brand Subtitle */}
          <p 
            className="text-[1.35rem] md:text-[1.6rem] mb-4 opacity-75"
            style={{ color: theme.secondaryColor }}
          >
            {t.brandSubtitle}
          </p>

          {/* Main Title */}
          <h1 
            className="text-4xl md:text-6xl font-bold mb-2"
            style={{ color: theme.textPrimary }}
          >
            {t.mainTitle}
          </h1>
          <h2 
            className="text-3xl md:text-5xl font-bold mb-6"
            style={{ color: theme.accentColor }}
          >
            {t.year}
          </h2>

          {/* Selector Title */}
          <h3 
            className="text-3xl md:text-4xl font-bold mb-4"
            style={{ color: theme.textPrimary }}
          >
            {t.title}
          </h3>

          {/* Description */}
          <div 
            className="text-[1.35rem] md:text-[1.6rem] mb-8 space-y-4"
            style={{ color: theme.textPrimary }}
          >
            <p>{t.description}</p>
            <p 
              className="text-[1.2rem] md:text-[1.35rem]"
              style={{ color: theme.secondaryColor }}
            >
              {t.subtitle}
            </p>
          </div>

          {/* Story Options */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Ottoman Story */}
            <Link
              href={`/${language}/patara_oszman/1`}
              className="rounded-xl p-6 hover:opacity-80 transition-all duration-200 cursor-pointer group block hover:scale-105 transform"
              style={{ 
                backgroundColor: `${theme.accentColor}20`,
                borderColor: '#7D1F16',
                borderWidth: '3px',
                borderStyle: 'solid'
              }}
            >
              <div className="text-4xl mb-4">🌙</div>
              <h4 
                className="font-semibold text-[1.65rem] md:text-[1.8rem] mb-3"
                style={{ color: theme.textPrimary }}
              >
                {t.osmanStory}
              </h4>
              <p 
                className="text-[1.2rem] md:text-[1.3rem] mb-4 leading-relaxed"
                style={{ color: theme.secondaryColor }}
              >
                {t.osmanDesc}
              </p>
              <div 
                className="text-[1.15rem] md:text-[1.25rem] font-medium group-hover:opacity-80 transition-opacity"
                style={{ color: theme.accentColor }}
              >
                {t.osmanAction}
              </div>
            </Link>
            
            {/* Hungarian Story */}
            <Link
              href={`/${language}/patara_magyar/1`}
              className="rounded-xl p-6 hover:opacity-80 transition-all duration-200 cursor-pointer group block hover:scale-105 transform"
              style={{ 
                backgroundColor: `${theme.accentColor}20`,
                borderColor: '#7D1F16',
                borderWidth: '3px',
                borderStyle: 'solid'
              }}
            >
              <div className="text-4xl mb-4">⚔️</div>
              <h4 
                className="font-semibold text-[1.65rem] md:text-[1.8rem] mb-3"
                style={{ color: theme.textPrimary }}
              >
                {t.magyarStory}
              </h4>
              <p 
                className="text-[1.2rem] md:text-[1.3rem] mb-4 leading-relaxed"
                style={{ color: theme.secondaryColor }}
              >
                {t.magyarDesc}
              </p>
              <div 
                className="text-[1.15rem] md:text-[1.25rem] font-medium group-hover:opacity-80 transition-opacity"
                style={{ color: theme.accentColor }}
              >
                {t.magyarAction}
              </div>
            </Link>
          </div>

          {/* Back Button */}
          <div className="mt-8">
            <Link
              href={`/${language}/`}
              className="text-stone-500 hover:opacity-70 transition-opacity duration-200 text-[1.1rem] md:text-[1.2rem]"
              style={{ color: theme.secondaryColor }}
            >
              {t.backButton}
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}