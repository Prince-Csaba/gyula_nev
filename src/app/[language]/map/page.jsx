'use client';

import { use, useEffect, useState } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { collection, getDocs } from 'firebase/firestore';
import { appDB } from '../../../lib/firebase-config';
import { useTheme } from '../../../contexts/ThemeContext';

// Static translations for the map page
const translations = {
  hu: {
    title: "Interaktív Térkép",
    subtitle: "Tatai Vár és környéke",
    description: "Fedezd fel a Tatai Vár környékét és a történelmi helyszíneket!",
    backButton: "← Vissza a főoldalra",
    loading: "Térkép betöltése...",
    mapInfo: "Tatai Vár - A középkori erődítmény nyomai"
  },
  en: {
    title: "Interactive Map",
    subtitle: "Tata Castle and surroundings",
    description: "Explore the Tata Castle area and historical locations!",
    backButton: "← Back to main page",
    loading: "Loading map...",
    mapInfo: "Tata Castle - Traces of the medieval fortress"
  },
  de: {
    title: "Interaktive Karte",
    subtitle: "Burg Tata und Umgebung",
    description: "Erkunden Sie das Gebiet um die Burg Tata und historische Orte!",
    backButton: "← Zurück zur Hauptseite",
    loading: "Karte wird geladen...",
    mapInfo: "Burg Tata - Spuren der mittelalterlichen Festung"
  }
};

export default function MapPage({ params }) {
  const { language } = use(params);
  const theme = useTheme();
  const [selectedCamp, setSelectedCamp] = useState(null);
  const [infoWindowPosition, setInfoWindowPosition] = useState(null);

  // Get translations for current language, fallback to Hungarian
  const t = translations[language] || translations.hu;

  // Tata Castle coordinates
  const tatacastleCenter = { lat: 47.64875042459502, lng: 18.319497992503226 };

  // Define bounds to restrict map view to castle and immediate surroundings (expanded)
  const castleBounds = {
    north: 47.6505,  // Extended northern boundary
    south: 47.6450,  // Extended southern boundary
    east: 18.3220,   // Extended eastern boundary  
    west: 18.3170    // Extended western boundary
  };

  // Fallback camp entries used when database is empty or unavailable
  const defaultCampMarkers = [
    {
      id: 1,
      name: "Estergon Aslanlari",
      faction: {
        hu: "Oszmán",
        en: "Ottoman",
        de: "Osmanisch"
      },
      campType: "ottoman",
      iconGlyph: "☪",
      position: { lat: 47.64911, lng: 18.31984 },
      fillColor: "#b45309",
      strokeColor: "#78350f",
      description: {
        hu: "Mock oszmán táborhely, kézi GPS-frissítéshez.",
        en: "Mock Ottoman camp location for manual GPS update.",
        de: "Mock-Standort fuer osmanisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 2,
      name: "Gölbasi Vitézei Egyesület",
      faction: {
        hu: "Oszmán",
        en: "Ottoman",
        de: "Osmanisch"
      },
      campType: "ottoman",
      iconGlyph: "☪",
      position: { lat: 47.64850836386573, lng: 18.31860646343278 },
      fillColor: "#b45309",
      strokeColor: "#78350f",
      description: {
        hu: "Mock oszmán táborhely, kézi GPS-frissítéshez.",
        en: "Mock Ottoman camp location for manual GPS update.",
        de: "Mock-Standort fuer osmanisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 3,
      name: "Kőszegi Ostromnapok Egyesület",
      faction: {
        hu: "Oszmán",
        en: "Ottoman",
        de: "Osmanisch"
      },
      campType: "ottoman",
      iconGlyph: "☪",
      position: { lat: 47.64969350468973, lng: 18.318990644685293 }, 
      fillColor: "#b45309", 
      strokeColor: "#78350f",
      description: {
        hu: "Mock oszmán táborhely, kézi GPS-frissítéshez.",
        en: "Mock Ottoman camp location for manual GPS update.",
        de: "Mock-Standort fuer osmanisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 4,
      name: "Múltunk és Jövőnk Egyesület",
      faction: {
        hu: "Oszmán",
        en: "Ottoman",
        de: "Osmanisch"
      },
      campType: "ottoman",
      iconGlyph: "☪",
      position: { lat: 47.64826635389724, lng: 18.318786207494018 }, 
      fillColor: "#b45309",
      strokeColor: "#78350f",
      description: {
        hu: "Mock oszmán táborhely, kézi GPS-frissítéshez.",
        en: "Mock Ottoman camp location for manual GPS update.",
        de: "Mock-Standort fuer osmanisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 5,
      name: "Nánai Solymos Vitézek",
      faction: {
        hu: "Oszmán",
        en: "Ottoman",
        de: "Osmanisch"
      },
      campType: "ottoman",
      iconGlyph: "☪",
      position: { lat: 47.648676409456534, lng: 18.318212176497816 },  
      fillColor: "#b45309",
      strokeColor: "#78350f",
      description: {
        hu: "Mock oszmán táborhely, kézi GPS-frissítéshez.",
        en: "Mock Ottoman camp location for manual GPS update.",
        de: "Mock-Standort fuer osmanisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 6,
      name: "Palotai Darabontok",
      faction: {
        hu: "Oszmán",
        en: "Ottoman",
        de: "Osmanisch"
      },
      campType: "ottoman",
      iconGlyph: "☪",
      position: { lat: 47.648594897110996, lng: 18.318478342763687 }, 
      fillColor: "#b45309",
      strokeColor: "#78350f",
      description: {
        hu: "Mock oszmán táborhely, kézi GPS-frissítéshez.",
        en: "Mock Ottoman camp location for manual GPS update.",
        de: "Mock-Standort fuer osmanisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 7,
      name: "Pattantyús Martalócok",
      faction: {
        hu: "Oszmán",
        en: "Ottoman",
        de: "Osmanisch"
      },
      campType: "ottoman",
      iconGlyph: "☪",
      position: { lat: 47.649816373836565, lng: 18.319020148984023 }, 
      fillColor: "#b45309",
      strokeColor: "#78350f",
      description: {
        hu: "Mock oszmán táborhely, kézi GPS-frissítéshez.",
        en: "Mock Ottoman camp location for manual GPS update.",
        de: "Mock-Standort fuer osmanisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 8,
      name: "Polskie Bractwo Sarmackie",
      faction: {
        hu: "Oszmán",
        en: "Ottoman",
        de: "Osmanisch"
      },
      campType: "ottoman",
      iconGlyph: "☪",
      position: { lat: 47.64950771431181, lng: 18.319218043136285 }, 
      fillColor: "#b45309",
      strokeColor: "#78350f",
      description: {
        hu: "Mock oszmán táborhely, kézi GPS-frissítéshez.",
        en: "Mock Ottoman camp location for manual GPS update.",
        de: "Mock-Standort fuer osmanisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 9,
      name: "Sarkackle Dziedzictwa",
      faction: {
        hu: "Oszmán",
        en: "Ottoman",
        de: "Osmanisch"
      },
      campType: "ottoman",
      iconGlyph: "☪",
      position: { lat: 47.6496625030848, lng: 18.31915953352311 }, 
      fillColor: "#b45309",
      strokeColor: "#78350f",
      description: {
        hu: "Mock oszmán táborhely, kézi GPS-frissítéshez.",
        en: "Mock Ottoman camp location for manual GPS update.",
        de: "Mock-Standort fuer osmanisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 10,
      name: "Tata Várának Seymenjei",
      faction: {
        hu: "Oszmán",
        en: "Ottoman",
        de: "Osmanisch"
      },
      campType: "ottoman",
      iconGlyph: "☪",
      position: { lat: 47.64931322164618, lng: 18.31961864076257 }, 
      fillColor: "#b45309",
      strokeColor: "#78350f",
      description: {
        hu: "Mock oszmán táborhely, kézi GPS-frissítéshez.",
        en: "Mock Ottoman camp location for manual GPS update.",
        de: "Mock-Standort fuer osmanisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 11,
      name: "Sólyom Hagyományörző Egyesület",
      faction: {
        hu: "Oszmán",
        en: "Ottoman",
        de: "Osmanisch"
      },
      campType: "ottoman",
      iconGlyph: "☪",
      position: { lat: 47.64939737838721, lng: 18.319432572783946 }, 
      fillColor: "#b45309",
      strokeColor: "#78350f",
      description: {
        hu: "Mock oszmán táborhely, kézi GPS-frissítéshez.",
        en: "Mock Ottoman camp location for manual GPS update.",
        de: "Mock-Standort fuer osmanisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 12,
      name: "Bennicum Montanum Landau 1630",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64786, lng: 18.31805 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 13,
      name: "Bocskai Angyalai",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64620099458294, lng: 18.319113067890907 }, 
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 14,
      name: "Druzina Patalnych Strelcov",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64733, lng: 18.31822 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 15,
      name: "Falkonetta Kompánia",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64711, lng: 18.31758 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 16,
      name: "Galgamenti Szabad Hajdúk",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.646080852217445, lng: 18.319356966799365 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 17,
      name: "Jurisics Miklós Bandérium",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64671, lng: 18.31793 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 18,
      name: "Lebregiment Thomas Sigismund",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64748, lng: 18.31728 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 19,
      name: "Losonczy István Hagyományörzők",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64682, lng: 18.31746 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 20,
      name: "Nyugati Végek Zsoldosai",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64581860246394, lng: 18.319674345869966 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 21,
      name: "Ős Út SE",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64724, lng: 18.31699 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 22,
      name: "Nádasdy Bandérium",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64602664139951, lng: 18.319472301785314 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 23,
      name: "Skandalia Dragoner",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64773, lng: 18.31719 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 24,
      name: "Szigeti Kompánia",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64705, lng: 18.31812 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 25,
      name: "Szolnoki Végház Zsoldosai",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64625, lng: 18.31821 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 26,
      name: "Thúry Vár Vitézei",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.64697, lng: 18.31737 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    },
    {
      id: 27,
      name: "Vörös Oroszlán Lovagrend",
      faction: {
        hu: "Magyar / Nyugati",
        en: "Hungarian / Western",
        de: "Ungarisch / Westlich"
      },
      campType: "hungarian-western",
      iconGlyph: "✠",
      position: { lat: 47.645856821138956, lng: 18.319636249634154 },
      fillColor: "#b91c1c",
      strokeColor: "#7f1d1d",
      description: {
        hu: "Mock magyar táborhely, kézi GPS-frissítéshez.",
        en: "Mock Hungarian camp location for manual GPS update.",
        de: "Mock-Standort fuer ungarisches Lager zur manuellen GPS-Aktualisierung."
      }
    }
  ];

  const [campMarkers, setCampMarkers] = useState(defaultCampMarkers);

  useEffect(() => {
    const normalizeCamp = (camp, fallbackId) => {
      const lat = Number(camp?.position?.lat);
      const lng = Number(camp?.position?.lng);

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return null;
      }

      const isOttoman = camp?.campType === 'ottoman';

      return {
        id: camp.id || fallbackId,
        name: camp.name || 'Unnamed Camp',
        faction: camp.faction || {
          hu: isOttoman ? 'Oszmán' : 'Magyar / Nyugati',
          en: isOttoman ? 'Ottoman' : 'Hungarian / Western',
          de: isOttoman ? 'Osmanisch' : 'Ungarisch / Westlich'
        },
        campType: camp.campType || (isOttoman ? 'ottoman' : 'hungarian-western'),
        iconGlyph: camp.iconGlyph || (isOttoman ? '☪' : '✠'),
        position: { lat, lng },
        fillColor: camp.fillColor || (isOttoman ? '#b45309' : '#b91c1c'),
        strokeColor: camp.strokeColor || (isOttoman ? '#78350f' : '#7f1d1d'),
        description: camp.description || {
          hu: 'Táborhely',
          en: 'Camp location',
          de: 'Lagerplatz'
        }
      };
    };

    const fetchCampMarkers = async () => {
      try {
        const snapshot = await getDocs(collection(appDB, 'camp_markers'));

        if (snapshot.empty) {
          return;
        }

        const loaded = snapshot.docs
          .map((campDoc) => normalizeCamp({ id: campDoc.id, ...campDoc.data() }, campDoc.id))
          .filter(Boolean);

        if (loaded.length > 0) {
          setCampMarkers(loaded);
        }
      } catch (error) {
        console.error('Failed to load camp markers from Firestore:', error);
      }
    };

    fetchCampMarkers();
  }, []);

  const getCampIcon = (camp) => {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30">
        <circle cx="15" cy="15" r="11" fill="${camp.fillColor}" stroke="${camp.strokeColor}" stroke-width="3" />
      </svg>
    `;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  };

  const firstCamp = campMarkers[0] || null;

  return (
    <div
      className="min-h-screen p-4"
      style={{ background: theme.gradient }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div
          className="backdrop-blur-lg rounded-2xl shadow-xl p-6 md:p-8 border mb-6"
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
                🗺️ {t.title}
              </h1>
              <h2
                className="text-xl md:text-2xl mb-2"
                style={{ color: theme.secondaryColor }}
              >
                {t.subtitle}
              </h2>
              <p
                className="text-sm md:text-base"
                style={{ color: theme.secondaryColor }}
              >
                {t.description}
              </p>
            </div>
          </div>
        </div>

        {/* Map Container */}
        <div
          className="backdrop-blur-lg rounded-2xl shadow-xl border overflow-hidden"
          style={{
            backgroundColor: `${theme.primaryColor}20`,
            borderColor: theme.accentColor
          }}
        >
          <div
            className="p-4 border-b"
            style={{
              backgroundColor: `${theme.accentColor}30`,
              borderBottomColor: theme.accentColor
            }}
          >
            <div className="flex items-center justify-between">
              <h3
                className="font-semibold text-lg"
                style={{ color: theme.textPrimary }}
              >
                📍 {t.mapInfo}
              </h3>
              <div
                className="text-sm"
                style={{ color: theme.secondaryColor }}
              >
                🏰 Tata Castle Area
              </div>
            </div>
          </div>

          {/* Google Maps with Camp Icons */}
          <div className="relative h-96 md:h-[600px]">
            {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? (
              <LoadScript googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}>
                <GoogleMap
                  mapContainerStyle={{ width: '100%', height: '100%' }}
                  center={tatacastleCenter}
                  zoom={18}

                  options={{
                    mapTypeId: 'satellite',
                    mapTypeControl: false,
                    // This removes the "Person" icon for Street View if you don't need it
                    streetViewControl: false,
                    // This removes the Fullscreen toggle if you want a cleaner look
                    fullscreenControl: false,
                    gestureHandling: 'greedy',
                    disableDefaultUI: false,
                    // Restrict map bounds to castle area only
                    restriction: {
                      latLngBounds: castleBounds,
                      strictBounds: false,
                    },
                    // Set zoom limits to keep focus on castle area
                    minZoom: 12,
                    maxZoom: 26,
                    // This removes labels, roads, and POI markers
                    styles: [
                      {
                        featureType: "all",
                        elementType: "labels",
                        stylers: [{ visibility: "off" }],
                      },
                    ],
                  }}
                  onClick={() => {
                    // Close popup when clicking on map
                    setSelectedCamp(null);
                    setInfoWindowPosition(null);
                  }}
                >
                  {campMarkers.map((camp) => (
                    <Marker
                      key={camp.id}
                      position={camp.position}
                      icon={getCampIcon(camp)}
                      label={{
                        text: camp.iconGlyph,
                        color: '#ffffff',
                        fontSize: '12px',
                        fontWeight: '700'
                      }}
                      onClick={(e) => {
                        setSelectedCamp(camp);
                        setInfoWindowPosition(camp.position);
                      }}
                    />
                  ))}

                  {/* Info Window Popup */}
                  {selectedCamp && infoWindowPosition && (
                    <InfoWindow
                      position={infoWindowPosition}
                      onCloseClick={() => {
                        setSelectedCamp(null);
                        setInfoWindowPosition(null);
                      }}
                      options={{
                        pixelOffset: new window.google.maps.Size(0, -10),
                        disableAutoPan: false,
                        maxWidth: 300,
                        alignBottom: true
                      }}
                    >
                      <div className="bg-white p-3 rounded-lg shadow-lg max-w-xs">
                        <h3
                          className="font-bold text-lg mb-2"
                          style={{ color: theme.secondaryColor }}
                        >
                          {selectedCamp.iconGlyph} {selectedCamp.name}
                        </h3>
                        <p className="text-gray-700 text-sm mb-3">
                          {selectedCamp.description[language] || selectedCamp.description.hu}
                        </p>
                        <div className="flex items-center text-xs text-gray-600 mb-2">
                          <div
                            className="w-3 h-3 rounded mr-2 border"
                            style={{
                              backgroundColor: selectedCamp.fillColor,
                              borderColor: selectedCamp.strokeColor
                            }}
                          ></div>
                          {selectedCamp.faction[language] || selectedCamp.faction.hu}
                        </div>
                        <div className="text-xs text-gray-600 font-mono">
                          {selectedCamp.position.lat.toFixed(6)}, {selectedCamp.position.lng.toFixed(6)}
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </GoogleMap>
              </LoadScript>
            ) : (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ backgroundColor: `${theme.primaryColor}40` }}
              >
                <div className="text-center p-8">
                  <div className="text-4xl mb-4">🗺️</div>
                  <h3
                    className="text-xl font-semibold mb-2"
                    style={{ color: theme.textPrimary }}
                  >
                    {t.mapInfo}
                  </h3>
                  <p
                    className="mb-4"
                    style={{ color: theme.secondaryColor }}
                  >
                    Coordinates: {tatacastleCenter.lat}, {tatacastleCenter.lng}
                  </p>
                  <div className="mb-4">
                    {firstCamp ? (
                      <div
                        className="inline-block px-3 py-1 rounded text-white text-sm"
                        style={{ backgroundColor: firstCamp.fillColor }}
                      >
                        {firstCamp.iconGlyph} {firstCamp.name}
                      </div>
                    ) : (
                      <div
                        className="inline-block px-3 py-1 rounded text-white text-sm"
                        style={{ backgroundColor: theme.accentColor }}
                      >
                        No camp markers yet
                      </div>
                    )}
                  </div>
                  <p
                    className="text-sm mb-4"
                    style={{ color: theme.secondaryColor }}
                  >
                    Google Maps API key required for interactive map
                  </p>
                  <div
                    className="text-xs mb-4"
                    style={{ color: theme.secondaryColor }}
                  >
                    Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your .env.local file
                  </div>
                  <a
                    href={`https://maps.google.com/?q=${tatacastleCenter.lat},${tatacastleCenter.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block px-4 py-2 text-white rounded-lg hover:opacity-80 transition-colors"
                    style={{ backgroundColor: theme.accentColor }}
                  >
                    Open in Google Maps
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Selected Camp Details */}
        {selectedCamp && (
          <div
            className="mt-6 backdrop-blur-lg rounded-2xl shadow-xl p-6 border"
            style={{
              backgroundColor: `${theme.primaryColor}20`,
              borderColor: theme.accentColor
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3
                className="font-semibold text-xl"
                style={{ color: theme.textPrimary }}
              >
                {selectedCamp.iconGlyph} {selectedCamp.name}
              </h3>
              <button
                onClick={() => setSelectedCamp(null)}
                className="hover:opacity-60 transition-colors"
                style={{ color: theme.secondaryColor }}
              >
                ✕
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4
                  className="font-medium mb-2"
                  style={{ color: theme.secondaryColor }}
                >
                  Leírás / Description
                </h4>
                <p style={{ color: theme.textPrimary }}>
                  {selectedCamp.description[language] || selectedCamp.description.hu}
                </p>
              </div>

              <div>
                <h4
                  className="font-medium mb-2"
                  style={{ color: theme.secondaryColor }}
                >
                  Koordináták / Coordinates
                </h4>
                <div className="space-y-1 text-xs font-mono" style={{ color: theme.secondaryColor }}>
                  <div>{selectedCamp.position.lat.toFixed(6)}, {selectedCamp.position.lng.toFixed(6)}</div>
                </div>
                <h4
                  className="font-medium mt-4 mb-2"
                  style={{ color: theme.secondaryColor }}
                >
                  Frakció / Faction
                </h4>
                <div className="text-sm" style={{ color: theme.textPrimary }}>
                  {selectedCamp.faction[language] || selectedCamp.faction.hu}
                </div>
              </div>
            </div>

            <div
              className="mt-4 pt-4 border-t flex items-center justify-between text-sm"
              style={{ borderTopColor: theme.accentColor }}
            >
              <div
                className="flex items-center"
                style={{ color: theme.secondaryColor }}
              >
                <div
                  className="w-4 h-4 rounded mr-2 border-2"
                  style={{
                    backgroundColor: selectedCamp.fillColor,
                    borderColor: selectedCamp.strokeColor
                  }}
                ></div>
                Camp ID: {selectedCamp.id}
              </div>
              <div style={{ color: theme.secondaryColor }}>
                {selectedCamp.campType}
              </div>
            </div>
          </div>
        )}

        {/* Map Legend/Info */}
        <div
          className="mt-6 backdrop-blur-lg rounded-2xl shadow-xl p-6 border"
          style={{
            backgroundColor: `${theme.primaryColor}20`,
            borderColor: theme.accentColor
          }}
        >
          <h3
            className="font-semibold text-lg mb-4"
            style={{ color: theme.textPrimary }}
          >
            🏛️ Helyszín információk / Location Information
          </h3>
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div
              className="rounded-lg p-4"
              style={{ backgroundColor: `${theme.accentColor}30` }}
            >
              <div className="text-2xl mb-2">🏰</div>
              <div
                className="font-medium mb-1"
                style={{ color: theme.textPrimary }}
              >
                Tatai Vár / Tata Castle
              </div>
              <div
                className="text-xs"
                style={{ color: theme.secondaryColor }}
              >
                Középkori erődítmény maradványai
              </div>
            </div>

            <div
              className="rounded-lg p-4"
              style={{ backgroundColor: `${theme.accentColor}30` }}
            >
              <div className="text-2xl mb-2">📍</div>
              <div
                className="font-medium mb-1"
                style={{ color: theme.textPrimary }}
              >
                Koordináták / Coordinates
              </div>
              <div
                className="text-xs"
                style={{ color: theme.secondaryColor }}
              >
                47.6488°N, 18.3195°E
              </div>
            </div>

            <div
              className="rounded-lg p-4"
              style={{ backgroundColor: `${theme.accentColor}30` }}
            >
              <div className="text-2xl mb-2">🎯</div>
              <div
                className="font-medium mb-1"
                style={{ color: theme.textPrimary }}
              >
                Helyszínek / Locations
              </div>
              <div
                className="text-xs"
                style={{ color: theme.secondaryColor }}
              >
                {campMarkers.length} aktív marker
              </div>
            </div>
          </div>

          {/* Camp Markers List */}
          <div
            className="border-t pt-4"
            style={{ borderTopColor: theme.accentColor }}
          >
            <h4
              className="font-medium mb-3"
              style={{ color: theme.textPrimary }}
            >
              📍 Aktív Helyszínek / Active Locations
            </h4>
            <div className="space-y-2">
              {campMarkers.map((camp) => (
                <div
                  key={camp.id}
                  className="rounded-lg p-3 border-l-4"
                  style={{
                    backgroundColor: `${theme.accentColor}30`,
                    borderLeftColor: camp.fillColor
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div
                        className="font-medium"
                        style={{ color: theme.textPrimary }}
                      >
                        {camp.iconGlyph} {camp.name}
                      </div>
                      <div
                        className="text-xs"
                        style={{ color: theme.secondaryColor }}
                      >
                        {camp.description[language] || camp.description.hu}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-4 h-4 rounded border-2"
                        style={{
                          backgroundColor: camp.fillColor,
                          borderColor: camp.strokeColor
                        }}
                      ></div>
                      <span
                        className="text-xs"
                        style={{ color: theme.secondaryColor }}
                      >
                        {camp.faction[language] || camp.faction.hu}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}