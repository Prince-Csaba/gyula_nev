import { ThemeProvider } from '../../contexts/ThemeContext';
import { CharacterProvider } from '../../contexts/CharacterContext';
import ConditionalPataraNavbar from '../../components/ConditionalPataraNavbar';
import { use } from 'react';

// SEO metadata for Patara story
export async function generateMetadata({ params }) {
  const { language } = await params;
  
  const seoData = {
    hu: {
      title: "Tatai Patara - Interaktív Történelmi Kaland | Past Compass",
      description: "Fedezd fel Tata történelmét interaktív GPS kalandon. Történelmi helyszínek, kulturális programok és izgalmas felfedezések várnak!",
      keywords: "Tata, Patara, történelmi játék, kultúra, interaktív túra, magyar történelem",
      ogTitle: "Tatai Patara - Interaktív Történelmi Kaland",
      ogDescription: "Lépj be Tata világába! Kulturális programok és történelmi felfedezések."
    },
    en: {
      title: "Tatai Patara - Interactive Historical Adventure | Past Compass",
      description: "Discover the history of Tata through interactive GPS adventures. Historical sites, cultural programs and exciting discoveries await!",
      keywords: "Tata, Patara, historical game, culture, interactive tour, Hungarian history",
      ogTitle: "Tatai Patara - Interactive Historical Adventure", 
      ogDescription: "Enter the world of Tata! Cultural programs and historical discoveries."
    },
    de: {
      title: "Tatai Patara - Interaktives Historisches Abenteuer | Past Compass",
      description: "Entdecke die Geschichte von Tata durch interaktive GPS-Abenteuer. Historische Stätten, kulturelle Programme und aufregende Entdeckungen warten!",
      keywords: "Tata, Patara, historisches Spiel, Kultur, interaktive Tour, ungarische Geschichte",
      ogTitle: "Tatai Patara - Interaktives Historisches Abenteuer",
      ogDescription: "Tritt ein in die Welt von Tata! Kulturelle Programme und historische Entdeckungen."
    }
  };

  const meta = seoData[language] || seoData.hu;

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    openGraph: {
      title: meta.ogTitle,
      description: meta.ogDescription,
      type: 'website',
      locale: language === 'hu' ? 'hu_HU' : language === 'en' ? 'en_US' : 'de_DE',
      url: `https://castleexplorer.hu/${language}`,
      images: [{ url: '/images/patara-og.jpg', width: 1200, height: 630 }]
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.ogTitle,
      description: meta.ogDescription,
      images: [{ url: '/images/patara-og.jpg' }]
    }
  };
}

export default function LanguageLayout({ children, params }) {
  const { language } = use(params);
  
  return (
    <ThemeProvider story="patara">
      <CharacterProvider>
        <ConditionalPataraNavbar currentLanguage={language} />
        {children}
      </CharacterProvider>
    </ThemeProvider>
  );
}