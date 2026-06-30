'use client';

import { useState, useEffect, use } from 'react';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../../../lib/firebase';
import { LanguageProvider } from '../../../../contexts/LanguageContext';
import { DifficultyProvider } from '../../../../contexts/DifficultyContext';
import Introduction from '../../../../components/universal/Introduction';
import Simple from '../../../../components/universal/Simple';
import GpsPre from '../../../../components/universal/GpsPre';
import Gps from '../../../../components/universal/Gps';
import PhotoCheck from '../../../../components/universal/PhotoCheck';
import Voice from '../../../../components/universal/Voice';
import FourSelector from '../../../../components/universal/FourSelector';
import Story from '../../../../components/universal/Story';
import Epilogue from '../../../../components/universal/Epilogue';
import Itinerary from '../../../../components/universal/Itinerary';
import TreasureHunt from '../../../../components/universal/TreasureHunt';
import Narrative from '../../../../components/universal/Narrative';
import Character from '../../../../components/universal/Character';
import Event from '../../../../components/universal/Event';
import Confirm from '../../../../components/universal/Confirm';
import Swing from '../../../../components/universal/Swing';
import ImageSelector from '../../../../components/universal/ImageSelector';
import Measure from '../../../../components/universal/Measure';
import Link from 'next/link';
import { ThemeProvider } from '../../../../contexts/ThemeContext';

// Component mapping - add more components here as you create them
const COMPONENT_MAP = {
  'introduction': Introduction,
  'simple': Simple,
  'gpspre': GpsPre,
  'gps': Gps,
  'photocheck': PhotoCheck,
  'voice': Voice,
  '4selector': FourSelector,
  'story': Story,
  'epilogue': Epilogue,
  'itinerary': Itinerary,
  'treasurehunt': TreasureHunt,
  'narrative': Narrative,
  'character': Character,
  'event': Event,
  'confirm': Confirm,
  'swing': Swing,
  'imageselector': ImageSelector,
  'measure': Measure,
};

export default function PataraOszmanStoryPage({ params }) {
  const unwrappedParams = use(params);
  const { language, page } = unwrappedParams;
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPageData = async () => {
      try {
        setLoading(true);
        const pageNumber = parseInt(page);

        if (isNaN(pageNumber)) {
          setError('Invalid page number');
          setLoading(false);
          return;
        }

        // Query for the specific page in patara_oszman collection
        const q = query(
          collection(db, 'patara_oszman'),
          where('order', '==', pageNumber)
        );

        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const doc = querySnapshot.docs[0];
          const data = { id: doc.id, ...doc.data() };
          setPageData(data);
        } else {
          setError(`Page ${pageNumber} not found`);
        }
      } catch (err) {
        console.error('Error fetching page:', err);
        setError('Failed to load page data');
      } finally {
        setLoading(false);
      }
    };

    fetchPageData();
  }, [page]);

  if (loading) {
    return (
      <div 
        className="min-h-screen flex items-start justify-center"
        style={{
          backgroundImage: 'url(/assets/patara_bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'left top',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400 mx-auto mb-4"></div>
          <p className="text-white bg-black bg-opacity-50 px-3 py-1 rounded">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center p-4"
        style={{
          backgroundImage: 'url(/assets/patara_bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="text-center bg-white bg-opacity-90 rounded-xl p-8">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-stone-700 mb-6">{error}</p>
          <Link href={`/${language}/kaland`} className="text-amber-600 hover:text-amber-700 font-semibold">
            ← Back to Story Selection
          </Link>
        </div>
      </div>
    );
  }

  const Component = COMPONENT_MAP[pageData.type];

  if (!Component) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center p-4"
        style={{
          backgroundImage: 'url(/assets/patara_bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="text-center bg-white bg-opacity-90 rounded-xl p-8">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Unknown Component</h1>
          <p className="text-stone-700 mb-6">Component type "{pageData.type}" not found</p>
          <Link href={`/${language}/kaland`} className="text-amber-600 hover:text-amber-700 font-semibold">
            ← Back to Story Selection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-[calc(100vh-64px)] flex items-start justify-center"
    >
      <div className="w-full max-w-[500px]"
            style={{
        backgroundImage: 'url(/assets/patara_bg.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'top left',
        backgroundRepeat: 'no-repeat'
      }}>
        <LanguageProvider value={language}>
          <DifficultyProvider>
            <ThemeProvider story="patara">
              <Component data={pageData} />
            </ThemeProvider>
          </DifficultyProvider>
        </LanguageProvider>
      </div>
    </div>
  );
}