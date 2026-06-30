'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collection, getDocs, orderBy, query, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function CorvinusTextsAdmin() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [stories, setStories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingField, setEditingField] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);

  // Text fields to display and edit
  const textFields = [
    { key: 'title', label: 'Title' },
    { key: 'text', label: 'Main Text' },
    { key: 'storytitle', label: 'Story Title' },
    { key: 'story', label: 'Story Content' },
    { key: 'question', label: 'Question' },
    { key: 'answers', label: 'Answers' },
    { key: 'correctanswer', label: 'Correct Answer' },
    { key: 'explanation', label: 'Explanation' },
    { key: 'buttontext', label: 'Button Text' },
  ];

  const languages = ['hu', 'en', 'de'];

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

  // Get text value for a specific field and language
  const getTextValue = (story, field, language) => {
    const value = story[field];
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[language] || '';
  };

  // Check if text exists for a language
  const hasText = (story, field, language) => {
    const value = getTextValue(story, field, language);
    return value.trim().length > 0;
  };

  // Check if any story has content for this field across any language
  const fieldHasContent = (fieldKey) => {
    return stories.some(story => 
      languages.some(lang => hasText(story, fieldKey, lang))
    );
  };

  // Start editing a field
  const startEditing = (storyId, field, language) => {
    const story = stories.find(s => s.id === storyId);
    const currentValue = getTextValue(story, field, language);
    setEditingField(`${storyId}-${field}-${language}`);
    setEditValue(currentValue);
  };

  // Save changes to database
  const saveChanges = async (storyId, field, language) => {
    setSaving(true);
    try {
      const storyRef = doc(db, 'corvinus', storyId);
      const story = stories.find(s => s.id === storyId);
      const currentField = story[field];
      
      let updatedField;
      if (typeof currentField === 'string' || !currentField) {
        // Convert to object structure
        updatedField = {
          hu: field === 'title' || field === 'text' ? (currentField || '') : '',
          en: '',
          de: ''
        };
        updatedField[language] = editValue;
      } else {
        // Update existing object
        updatedField = {
          ...currentField,
          [language]: editValue
        };
      }

      await updateDoc(storyRef, {
        [field]: updatedField
      });

      // Update local state
      setStories(prev => prev.map(s => 
        s.id === storyId 
          ? { ...s, [field]: updatedField }
          : s
      ));

      setEditingField(null);
      setEditValue('');
    } catch (error) {
      console.error('Error saving changes:', error);
      alert('Error saving changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingField(null);
    setEditValue('');
  };

  if (loading || !user || !isAdmin()) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  // Filter text fields to only show those with content (calculated each render)
  const visibleFields = textFields.filter(field => fieldHasContent(field.key));

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/admin/stories/corvinus" className="text-stone-600 hover:text-stone-900 mr-4">
                ← Back to Stories
              </Link>
              <h1 className="text-2xl font-bold text-stone-900">Text Management - Corvinus</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md">
          <div className="px-6 py-4 border-b border-stone-200">
            <h2 className="text-lg font-semibold text-stone-900">Text Fields Overview</h2>
            <p className="text-stone-600">Click on any text field to edit</p>
          </div>
          
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mx-auto"></div>
              <p className="mt-2 text-stone-600">Loading stories...</p>
            </div>
          ) : (
            <div>
              {/* Grid Container */}
              <div className="min-w-full">
                {/* Header Row */}
                <div className="overflow-x-auto">
                  <div className="grid bg-stone-50 border-b border-stone-200 min-w-max" 
                       style={{
                         gridTemplateColumns: `200px ${visibleFields.map(field => 
                           field.key === 'text' || field.key === 'story' ? '400px' : field.key === 'title' ? '200px' : '250px'
                         ).join(' ')}`
                       }}>
                    <div className="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">
                      Story
                    </div>
                    {visibleFields.map(field => (
                      <div key={field.key} className="px-3 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">
                        {field.label}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Story Rows */}
                {stories.map((story) => (
                  <div key={story.id} className="border-b border-stone-200 hover:bg-stone-50 overflow-x-auto">
                    <div className="grid min-w-max"
                         style={{
                           gridTemplateColumns: `200px ${visibleFields.map(field => 
                             field.key === 'text' || field.key === 'story' ? '400px' : field.key === 'title' ? '200px' : '250px'
                           ).join(' ')}`
                         }}>
                    <div className="px-6 py-4 text-sm font-medium text-stone-900 sticky left-0 bg-white">
                      <div className="font-semibold">{story.id}</div>
                      <div className="text-xs text-stone-500">Order: {story.order}</div>
                    </div>
                    {visibleFields.map(field => (
                      <div key={field.key} className="px-3 py-4 text-sm text-stone-900">
                        <div className="space-y-3">
                            {languages.map(lang => {
                              const fieldId = `${story.id}-${field.key}-${lang}`;
                              const isEditing = editingField === fieldId;
                              const textValue = getTextValue(story, field.key, lang);
                              const hasTextContent = hasText(story, field.key, lang);
                              
                              return (
                                <div key={lang} className="border border-stone-200 rounded p-3 bg-stone-50">
                                  <div className="flex items-start space-x-3">
                                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium min-w-[32px] justify-center ${
                                      hasTextContent 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-red-100 text-red-800'
                                    }`}>
                                      {lang.toUpperCase()}
                                    </span>
                                    {isEditing ? (
                                      <div className="flex-1 flex items-start space-x-2">
                                        <textarea
                                          value={editValue}
                                          onChange={(e) => setEditValue(e.target.value)}
                                          className="flex-1 min-h-[120px] p-3 border border-stone-300 rounded text-sm resize-y font-mono"
                                          rows={6}
                                          style={{ width: '100%', maxWidth: '100%' }}
                                        />
                                        <div className="flex flex-col space-y-1 flex-shrink-0">
                                          <button
                                            onClick={() => saveChanges(story.id, field.key, lang)}
                                            disabled={saving}
                                            className="px-3 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 disabled:opacity-50"
                                          >
                                            {saving ? '...' : '✓'}
                                          </button>
                                          <button
                                            onClick={cancelEditing}
                                            disabled={saving}
                                            className="px-3 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700 disabled:opacity-50"
                                          >
                                            ✕
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <div 
                                        className="flex-1 cursor-pointer hover:bg-stone-100 p-2 rounded text-xs min-h-[120px] overflow-hidden"
                                        onClick={() => startEditing(story.id, field.key, lang)}
                                        style={{ width: '100%' }}
                                      >
                                        {textValue ? (
                                          <div className="text-stone-900 whitespace-pre-wrap leading-relaxed">
                                            {textValue}
                                          </div>
                                        ) : (
                                          <span className="text-stone-400 italic">Click to add {lang.toUpperCase()} text</span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                      </div>
                    ))}                    </div>                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}