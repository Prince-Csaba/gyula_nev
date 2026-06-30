'use client';

import { useState, useEffect, use } from 'react';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import Introduction from '../../../components/universal/Introduction';
import Simple from '../../../components/universal/Simple';
import GpsPre from '../../../components/universal/GpsPre';
import Gps from '../../../components/universal/Gps';
import PhotoCheck from '../../../components/universal/PhotoCheck';
import Voice from '../../../components/universal/Voice';
import FourSelector from '../../../components/universal/FourSelector';
import Story from '../../../components/universal/Story';
import Epilogue from '../../../components/universal/Epilogue';
import Itinerary from '../../../components/universal/Itinerary';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

// Component mapping - add more components here as you create them
const COMPONENT_MAP = {
  'introduction': Introduction,
  'simple': Simple,
  'gpspre': GpsPre,
  'gps': Gps,
  'photocheck': PhotoCheck,
  'voice': Voice,
  'fourselector': FourSelector,
  'story': Story,
  'epilogue': Epilogue,
  'itinerary': Itinerary,
};

/* last comment of the old design */

export default function CorvinusPage({ params }) {
  const unwrappedParams = use(params);
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPageData = async () => {
      try {
        setLoading(true);
        const pageNumber = parseInt(unwrappedParams.page);

        if (isNaN(pageNumber)) {
          setError('Invalid page number');
          return;
        }

        // Query the corvinus collection for document with matching order
        const q = query(
          collection(db, 'corvinus'),
          where('order', '==', pageNumber)
        );

        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          setError(`No content found for page ${pageNumber}`);
          return;
        }

        // Get the first matching document
        const docData = querySnapshot.docs[0].data();
        setPageData({
          id: querySnapshot.docs[0].id,
          ...docData
        });

      } catch (err) {
        console.error('Error fetching page data:', err);
        setError('Failed to load page content');
      } finally {
        setLoading(false);
      }
    };

    fetchPageData();
  }, [unwrappedParams.page]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br flex items-center justify-center text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-300 mx-auto mb-4"></div>
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br flex items-center justify-center text-white">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-red-400 mb-4">Error</h1>
          <p className="text-lg text-gray-300">{error}</p>
          <Link
            href="/corvinus/1"
            className="inline-block mt-4 px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
          >
            Go to Page 1
          </Link>
        </div>
      </div>
    );
  }

  if (!pageData) {
    return null;
  }

  // Get the component to render based on the type from database
  const ComponentToRender = COMPONENT_MAP[pageData.type];

  if (!ComponentToRender) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-700 flex items-center justify-center text-white">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-red-400 mb-4">Component Not Found</h1>
          <p className="text-lg text-gray-300">
            Component &quot;{pageData.type}&quot; is not available
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-4 bg-white min-h-screen">
      <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl 2xl:max-w-[500px] mx-auto md:border-2 md:border-amber-600 
      md:border-opacity-60 md:rounded-3xl md:shadow-2xl md:bg-stone-50 md:bg-opacity-98 relative overflow-hidden">
        {/* Marble texture background elements */}
        <div className="absolute -top-20 -left-20 w-32 h-32 bg-amber-600 rounded-full opacity-10 z-0"></div>
        <div className="absolute -bottom-16 -right-16 w-24 h-24 bg-red-500 rounded-full opacity-15 z-0"></div>
        <div className="sm:p-6 relative z-10">
          <Navbar />
          <ComponentToRender data={pageData} />
        </div>
      </div>
    </div>
  );
}
