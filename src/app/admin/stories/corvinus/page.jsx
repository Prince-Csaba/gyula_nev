'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function CorvinusStoriesAdmin() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [stories, setStories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && (!user || !isAdmin())) {
      router.push('/login');
    }
  }, [user, loading, isAdmin, router]);

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const q = query(collection(db, 'corvinus'), orderBy('order', 'asc'));
        const querySnapshot = await getDocs(q);
        const storiesData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setStories(storiesData);
      } catch (error) {
        console.error('Error fetching corvinus stories:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user && isAdmin()) {
      fetchStories();
    }
  }, [user, isAdmin]);

  if (loading || !user || !isAdmin()) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/admin" className="text-stone-600 hover:text-stone-900 mr-4">
                ← Back to Admin
              </Link>
              <h1 className="text-2xl font-bold text-stone-900">Corvinus Castle Stories</h1>
            </div>
            <Link 
              href="/admin/stories/corvinus/texts"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              📝 Manage Texts
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-stone-200">
            <h2 className="text-lg font-semibold text-stone-900">Database Entries</h2>
            <p className="text-stone-600">Total entries: {stories.length}</p>
          </div>
          
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto"></div>
              <p className="mt-2 text-stone-600">Loading stories...</p>
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {stories.map((story) => (
                <div key={story.id} className="p-6 hover:bg-stone-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center mb-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 mr-3">
                          Order: {story.order}
                        </span>
                        <h3 className="text-lg font-medium text-stone-900">{story.id}</h3>
                      </div>
                      
                      {/* Display available languages */}
                      <div className="flex items-center mb-2">
                        <span className="text-sm text-stone-600 mr-2">Languages:</span>
                        <div className="flex space-x-2">
                          {story.text_hu && (
                            <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">HU</span>
                          )}
                          {story.text_en && (
                            <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-800">EN</span>
                          )}
                          {story.text_ro && (
                            <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-purple-100 text-purple-800">RO</span>
                          )}
                        </div>
                      </div>

                      {/* Display additional info */}
                      <div className="text-sm text-stone-600">
                        {story.difficultnav && (
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-red-100 text-red-800 mr-2">
                            Difficult Navigation
                          </span>
                        )}
                        {story.additionalStories && story.additionalStories.length > 0 && (
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-yellow-100 text-yellow-800 mr-2">
                            +{story.additionalStories.length} Additional Stories
                          </span>
                        )}
                        {story.gps && (
                          <span className="text-xs text-stone-500">
                            GPS: {story.gps.latitude}, {story.gps.longitude}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <Link 
                      href={`/admin/stories/corvinus/${story.id}`}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-amber-600 hover:bg-amber-700 transition-colors"
                    >
                      Edit Entry
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}