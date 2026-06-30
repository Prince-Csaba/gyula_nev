'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

export default function StoryEditPage() {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();
  const params = useParams();
  const collection = params.collection;
  const storyId = params.id;

  const [story, setStory] = useState(null);
  const [editingFields, setEditingFields] = useState({});
  const [editableStory, setEditableStory] = useState({});
  const [saving, setSaving] = useState(false);
  const [newDocumentId, setNewDocumentId] = useState('');
  const [creatingNewDoc, setCreatingNewDoc] = useState(false);

  // Dynamic theming based on collection
  const theme = useMemo(() => {
    if (collection === 'corvinus') {
      return {
        bgColor: 'bg-amber-600',
        hoverBg: 'hover:bg-amber-700',
        borderColor: 'border-amber-600',
        textColor: 'text-amber-600',
        ringColor: 'ring-amber-600',
        hoverText: 'hover:text-amber-600',
        name: 'Corvinus'
      };
    } else {
      return {
        bgColor: 'bg-green-600',
        hoverBg: 'hover:bg-green-700',
        borderColor: 'border-green-600',
        textColor: 'text-green-600',
        ringColor: 'ring-green-600',
        hoverText: 'hover:text-green-600',
        name: 'Areopolis'
      };
    }
  }, [collection]);

  useEffect(() => {
    if (!loading && (!user || !isAdmin())) {
      router.push('/admin');
      return;
    }

    if (user && storyId && collection) {
      fetchStory();
    }
  }, [user, loading, isAdmin, storyId, collection, router]);

  const fetchStory = async () => {
    try {
      const docRef = doc(db, collection, storyId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        setStory({ id: docSnap.id, ...data });
      } else {
        console.error('No such document!');
        router.push(`/admin/stories/${collection}`);
      }
    } catch (error) {
      console.error('Error fetching document:', error);
    }
  };

  const startEditing = (field) => {
    setEditingFields({ ...editingFields, [field]: true });
    setEditableStory({ ...editableStory, [field]: story[field] });
  };

  const cancelEditing = (field) => {
    const newEditingFields = { ...editingFields };
    delete newEditingFields[field];
    setEditingFields(newEditingFields);
    
    const newEditableStory = { ...editableStory };
    delete newEditableStory[field];
    setEditableStory(newEditableStory);
  };

  const handleFieldChange = (field, value) => {
    setEditableStory({ ...editableStory, [field]: value });
  };

  const saveField = async (field) => {
    setSaving(true);
    try {
      const docRef = doc(db, collection, storyId);
      const updateData = { [field]: editableStory[field] };
      await updateDoc(docRef, updateData);
      
      setStory({ ...story, [field]: editableStory[field] });
      cancelEditing(field);
      console.log('Field updated successfully');
    } catch (error) {
      console.error('Error updating field:', error);
      alert('Error updating field. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const duplicateDocument = async () => {
    if (!newDocumentId.trim()) {
      alert('Please enter a valid document ID');
      return;
    }

    setCreatingNewDoc(true);
    try {
      const newDocRef = doc(db, collection, newDocumentId);
      const newDocSnap = await getDoc(newDocRef);
      
      if (newDocSnap.exists()) {
        alert('A document with this ID already exists. Please choose a different ID.');
        return;
      }

      const { id: currentId, ...documentData } = story;
      await setDoc(newDocRef, documentData);
      
      router.push(`/admin/stories/${collection}/${newDocumentId}`);
    } catch (error) {
      console.error('Error creating new document:', error);
      alert('Error creating new document. Please try again.');
    } finally {
      setCreatingNewDoc(false);
    }
  };

  const cancelDocumentIdEdit = () => {
    setNewDocumentId('');
    setEditingFields({ ...editingFields, documentId: false });
  };

  const renderValue = (key, value, isEditable = false) => {
    const isEditing = editingFields[key];
    const currentValue = isEditing ? editableStory[key] : value;

    if (isEditing && isEditable) {
      if (typeof value === 'boolean') {
        return (
          <div className="flex items-center space-x-4">
            <select
              value={currentValue ? 'true' : 'false'}
              onChange={(e) => handleFieldChange(key, e.target.value === 'true')}
              className={`border rounded px-3 py-2 focus:outline-none focus:ring-2 ${theme.ringColor}`}
            >
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
            <div className="flex space-x-2">
              <button
                onClick={() => saveField(key)}
                disabled={saving}
                className={`px-3 py-1 ${theme.bgColor} text-white rounded text-sm ${theme.hoverBg} disabled:opacity-50`}
              >
                {saving ? '...' : '✓'}
              </button>
              <button
                onClick={() => cancelEditing(key)}
                className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
              >
                ✕
              </button>
            </div>
          </div>
        );
      }

      if (typeof value === 'number') {
        return (
          <div className="flex items-center space-x-4">
            <input
              type="number"
              value={currentValue || ''}
              onChange={(e) => handleFieldChange(key, Number(e.target.value))}
              className={`border rounded px-3 py-2 focus:outline-none focus:ring-2 ${theme.ringColor} font-mono`}
            />
            <div className="flex space-x-2">
              <button
                onClick={() => saveField(key)}
                disabled={saving}
                className={`px-3 py-1 ${theme.bgColor} text-white rounded text-sm ${theme.hoverBg} disabled:opacity-50`}
              >
                {saving ? '...' : '✓'}
              </button>
              <button
                onClick={() => cancelEditing(key)}
                className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
              >
                ✕
              </button>
            </div>
          </div>
        );
      }

      if (typeof value === 'string') {
        if (key === 'type') {
          return (
            <div className="space-y-3">
              <input
                type="text"
                value={currentValue || ''}
                onChange={(e) => handleFieldChange(key, e.target.value)}
                className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 ${theme.ringColor}`}
                placeholder="Enter story type (e.g., gps, story, map, voice)"
              />
              <div className="flex flex-wrap gap-2 mb-2">
                <span className="text-xs text-stone-600">Common types:</span>
                {['gps', 'story', 'map', 'voice', 'photo', 'introduction', 'epilogue', 'event', 'confirm', 'swing', 'measure'].map(typeOption => (
                  <button
                    key={typeOption}
                    onClick={() => handleFieldChange(key, typeOption)}
                    className="px-2 py-1 text-xs bg-stone-100 hover:bg-stone-200 rounded transition-colors"
                  >
                    {typeOption}
                  </button>
                ))}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => saveField(key)}
                  disabled={saving}
                  className={`px-4 py-2 ${theme.bgColor} text-white rounded text-sm ${theme.hoverBg} disabled:opacity-50`}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={() => cancelEditing(key)}
                  className="px-4 py-2 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          );
        }

        return (
          <div className="space-y-3">
            <textarea
              value={currentValue || ''}
              onChange={(e) => handleFieldChange(key, e.target.value)}
              className={`w-full border rounded p-3 focus:outline-none focus:ring-2 ${theme.ringColor} min-h-32`}
              rows="6"
              placeholder="Enter text content"
            />
            <div className="flex space-x-2">
              <button
                onClick={() => saveField(key)}
                disabled={saving}
                className={`px-4 py-2 ${theme.bgColor} text-white rounded text-sm ${theme.hoverBg} disabled:opacity-50`}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                onClick={() => cancelEditing(key)}
                className="px-4 py-2 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        );
      }
    }

    // Display mode - show the value with edit button if editable
    if (typeof value === 'object' && value !== null) {
      return (
        <div className="bg-stone-50 border rounded p-3">
          <pre className="whitespace-pre-wrap text-sm text-stone-900">{JSON.stringify(value, null, 2)}</pre>
          {isEditable && (
            <button
              onClick={() => startEditing(key)}
              className={`mt-2 p-1 text-stone-400 ${theme.hoverText} transition-colors`}
              title={`Edit ${key}`}
            >
              ✏️
            </button>
          )}
        </div>
      );
    }

    if (typeof value === 'boolean') {
      return (
        <div className="flex items-center justify-between">
          <span className={`px-3 py-1 rounded text-sm font-mono ${value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {value ? 'true' : 'false'}
          </span>
          {isEditable && (
            <button
              onClick={() => startEditing(key)}
              className={`p-1 text-stone-400 ${theme.hoverText} transition-colors`}
              title={`Edit ${key}`}
            >
              ✏️
            </button>
          )}
        </div>
      );
    }

    if (typeof value === 'number') {
      return (
        <div className="flex items-center justify-between">
          <span className="text-stone-900 font-mono">{value}</span>
          {isEditable && (
            <button
              onClick={() => startEditing(key)}
              className={`p-1 text-stone-400 ${theme.hoverText} transition-colors`}
              title={`Edit ${key}`}
            >
              ✏️
            </button>
          )}
        </div>
      );
    }

    if (typeof value === 'string') {
      return (
        <div className="space-y-2">
          <div className="bg-stone-50 border rounded p-3 max-h-32 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-stone-900">{value || 'Not set'}</pre>
          </div>
          {isEditable && (
            <button
              onClick={() => startEditing(key)}
              className={`p-1 text-stone-400 ${theme.hoverText} transition-colors`}
              title={`Edit ${key}`}
            >
              ✏️
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="flex items-center justify-between">
        <span className="text-stone-600 italic">Unknown type: {typeof value}</span>
        {isEditable && (
          <button
            onClick={() => startEditing(key)}
            className={`p-1 text-stone-400 ${theme.hoverText} transition-colors`}
            title={`Edit ${key}`}
          >
            ✏️
          </button>
        )}
      </div>
    );
  };

  // Field organization
  const coreFields = ['id', 'type', 'order', 'buttonbool', 'difficultnav'];
  const textFields = ['title', 'explanation', 'text'];
  const storyTextFields = ['storyText'];
  const otherFields = story ? Object.keys(story).filter(key => 
    !coreFields.includes(key) && 
    !textFields.includes(key) && 
    !storyTextFields.includes(key)
  ) : [];

  if (loading) return <div className="p-6">Loading...</div>;
  if (!story) return <div className="p-6">Loading story...</div>;

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push(`/admin/stories/${collection}`)}
                className="text-stone-600 hover:text-stone-900 transition-colors"
                title="Back to stories list"
              >
                ← Back
              </button>
              <div>
                <h1 className={`text-2xl font-bold ${theme.textColor}`}>
                  {theme.name} Story Editor
                </h1>
                <p className="text-stone-600 mt-1">
                  Editing: {story.id}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Core Properties */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b">
              <h2 className={`text-lg font-semibold ${theme.textColor}`}>Core Properties</h2>
            </div>
            <div className="p-6 space-y-6">
              {/* Document ID Section */}
              <div className="border-b pb-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-medium text-stone-700">Document ID</h3>
                    <p className="text-xs text-stone-500 mt-1">Current: {story.id}</p>
                  </div>
                </div>
                
                {!editingFields.documentId ? (
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-stone-900">{story.id}</span>
                    <button
                      onClick={() => setEditingFields({ ...editingFields, documentId: true })}
                      className={`p-1 text-stone-400 ${theme.hoverText} transition-colors`}
                      title="Duplicate this document with new ID"
                    >
                      📋
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={newDocumentId}
                      onChange={(e) => setNewDocumentId(e.target.value)}
                      placeholder="Enter new document ID"
                      className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 ${theme.ringColor}`}
                    />
                    <div className="flex space-x-2">
                      <button
                        onClick={duplicateDocument}
                        disabled={creatingNewDoc || !newDocumentId.trim()}
                        className={`px-4 py-2 ${theme.bgColor} text-white rounded text-sm ${theme.hoverBg} disabled:opacity-50`}
                      >
                        {creatingNewDoc ? 'Creating...' : 'Create Copy'}
                      </button>
                      <button
                        onClick={cancelDocumentIdEdit}
                        className="px-4 py-2 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {coreFields.filter(field => field !== 'id' && story.hasOwnProperty(field)).map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-stone-700 mb-2">{field}</label>
                  {renderValue(field, story[field], true)}
                </div>
              ))}
            </div>
          </div>

          {/* Main Text Content */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b">
              <h2 className={`text-lg font-semibold ${theme.textColor}`}>Main Text Content</h2>
              <p className="text-sm text-stone-500 mt-1">Complex objects shown as JSON (editing not supported)</p>
            </div>
            <div className="p-6 space-y-6">
              {textFields.filter(field => story.hasOwnProperty(field)).map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-stone-700 mb-2">{field}</label>
                  {renderValue(field, story[field], false)}
                </div>
              ))}
            </div>
          </div>

          {/* Story Text Content */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b">
              <h2 className={`text-lg font-semibold ${theme.textColor}`}>Story Text Content</h2>
            </div>
            <div className="p-6 space-y-6">
              {storyTextFields.filter(field => story.hasOwnProperty(field)).map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-stone-700 mb-2">{field}</label>
                  {renderValue(field, story[field], true)}
                </div>
              ))}
            </div>
          </div>

          {/* Other Fields */}
          {otherFields.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-6 border-b">
                <h2 className={`text-lg font-semibold ${theme.textColor}`}>Other Fields</h2>
              </div>
              <div className="p-6 space-y-6">
                {otherFields.map((field) => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-stone-700 mb-2">{field}</label>
                    {renderValue(field, story[field], true)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}