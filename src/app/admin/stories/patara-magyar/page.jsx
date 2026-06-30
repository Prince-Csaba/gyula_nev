'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function PataraHungarianStoriesAdmin() {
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
        const q = query(collection(db, 'patara_magyar'), orderBy('order', 'asc'));
        const querySnapshot = await getDocs(q);
        const storiesData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setStories(storiesData);
      } catch (error) {
        console.error('Error fetching patara magyar stories:', error);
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
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-stone-800">Patara Hungarian Stories Admin</h1>
          <Link
            href="/admin"
            className="px-4 py-2 bg-stone-600 text-white rounded-lg hover:bg-stone-700 transition-colors"
          >
            ← Back to Admin
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto"></div>
            <p className="mt-2 text-stone-600">Loading stories...</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6 border-b border-stone-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-stone-800">
                  ⚔️ Hungarian Story - {stories.length} Pages
                </h2>
                <Link
                  href="/admin/stories/patara-magyar/new"
                  className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                >
                  + Add New Page
                </Link>
              </div>
            </div>

            {stories.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-stone-400 mb-4">⚔️</div>
                <h3 className="text-lg font-medium text-stone-600 mb-2">
                  No Hungarian story pages yet
                </h3>
                <p className="text-stone-500 mb-4">
                  Create your first Hungarian story page to get started.
                </p>
                <Link
                  href="/admin/stories/patara-magyar/new"
                  className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                >
                  Create First Page
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-stone-200">
                {stories.map((story) => (
                  <Link
                    key={story.id}
                    href={`/admin/stories/patara-magyar/${story.id}`}
                    className="block p-6 hover:bg-stone-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="inline-flex items-center justify-center w-8 h-8 bg-amber-100 text-amber-800 rounded-full text-sm font-medium">
                            {story.order}
                          </span>
                          <h3 className="text-lg font-medium text-stone-800">
                            {story.hu?.title || story.en?.title || 'Untitled'}
                          </h3>
                          <span className="px-2 py-1 bg-stone-100 text-stone-700 rounded text-xs font-medium">
                            {story.type}
                          </span>
                        </div>
                        <p className="text-stone-600 text-sm line-clamp-2">
                          {story.hu?.description || story.en?.description || 'No description'}
                        </p>
                      </div>
                      <div className="text-stone-400">
                        →
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}