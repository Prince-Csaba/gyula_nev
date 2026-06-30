'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/CentralAuthContext';
import { useCharacters } from '../../../contexts/CharacterContext';
import { useRouter } from 'next/navigation';

const AdminCharacters = () => {
  const { user, isAdmin } = useAuth();
  const { characters, loading, addCharacter, updateCharacter, deleteCharacter } = useCharacters();
  const router = useRouter();
  
  const [showForm, setShowForm] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState(null);
  const [formData, setFormData] = useState({
    name: { hu: '', en: '', de: '' },
    role: { hu: '', en: '', de: '' },
    category: 'hungarian',
    image: '',
    fullDescription: { hu: '', en: '', de: '' }
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  // Redirect if not admin
  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      router.push('/login');
    }
  }, [user, isAdmin, loading, router]);

  // Reset form
  const resetForm = () => {
    setFormData({
      name: { hu: '', en: '', de: '' },
      role: { hu: '', en: '', de: '' },
      category: 'hungarian',
      image: '',
      fullDescription: { hu: '', en: '', de: '' }
    });
    setEditingCharacter(null);
    setShowForm(false);
  };

  // Handle form input changes
  const handleInputChange = (field, language, value) => {
    if (language) {
      setFormData(prev => ({
        ...prev,
        [field]: {
          ...prev[field],
          [language]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  // Start editing a character
  const startEdit = (character) => {
    // Helper function to ensure we have proper multilingual structure
    const ensureMultilingualField = (field, fallback = '') => {
      if (!field) return { hu: fallback, en: fallback, de: fallback };
      if (typeof field === 'string') return { hu: field, en: field, de: field };
      if (typeof field === 'object') {
        return {
          hu: field.hu || fallback,
          en: field.en || fallback, 
          de: field.de || fallback
        };
      }
      return { hu: fallback, en: fallback, de: fallback };
    };

    setFormData({
      name: ensureMultilingualField(character.name),
      role: ensureMultilingualField(character.role),
      category: character.category || 'hungarian',
      image: character.image || '',
      fullDescription: ensureMultilingualField(character.fullDescription)
    });
    setEditingCharacter(character);
    setShowForm(true);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingCharacter) {
        await updateCharacter(editingCharacter.id, formData);
        setMessage({ type: 'success', text: 'Character updated successfully!' });
      } else {
        await addCharacter(formData);
        setMessage({ type: 'success', text: 'Character added successfully!' });
      }
      resetForm();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Error saving character:', error);
      setMessage({ type: 'error', text: 'Error saving character. Please try again.' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  // Handle character deletion
  const handleDelete = async (characterId, characterNameObj) => {
    const displayName = characterNameObj?.hu || 'this character';
    if (window.confirm(`Are you sure you want to delete "${displayName}"?`)) {
      try {
        await deleteCharacter(characterId);
        setMessage({ type: 'success', text: 'Character deleted successfully!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } catch (error) {
        console.error('Error deleting character:', error);
        setMessage({ type: 'error', text: 'Error deleting character. Please try again.' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    }
  };

  // Category options
  const categoryOptions = [
    { value: 'hungarian', label: 'Hungarian', color: '#8B5CF6' },
    { value: 'ottoman', label: 'Ottoman', color: '#EF4444' },
    { value: 'western', label: 'Western', color: '#10B981' }
  ];

  // Helper function to safely get character name
  const getCharacterName = (character) => {
    if (!character.name) return 'Unnamed Character';
    
    // If name is a string, return it directly
    if (typeof character.name === 'string') return character.name;
    
    // If name is an object with language keys
    if (typeof character.name === 'object') {
      return character.name.hu || character.name.en || character.name.de || 'Unnamed Character';
    }
    
    return 'Unnamed Character';
  };

  // Helper function to safely get character role
  const getCharacterRole = (character) => {
    if (!character.role) return 'No role specified';
    
    // If role is a string, return it directly
    if (typeof character.role === 'string') return character.role;
    
    // If role is an object with language keys
    if (typeof character.role === 'object') {
      return character.role.hu || character.role.en || character.role.de || 'No role specified';
    }
    
    return 'No role specified';
  };

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h1>
          <p className="text-gray-600">You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Character Management</h1>
              <p className="text-gray-600 mt-2">Manage characters for the Patara experience</p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Add New Character
            </button>
          </div>
        </div>

        {/* Message */}
        {message.text && (
          <div className={`p-4 rounded-lg mb-6 ${
            message.type === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-800' 
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            {message.text}
          </div>
        )}

        {/* Character Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                {editingCharacter ? 'Edit Character' : 'Add New Character'}
              </h2>
              <button
                onClick={resetForm}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', null, e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  {categoryOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => handleInputChange('image', null, e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              {/* Multilingual Fields */}
              {['name', 'role', 'fullDescription'].map(field => (
                <div key={field} className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900 capitalize">
                    {field.replace(/([A-Z])/g, ' $1').toLowerCase()}
                  </h3>
                  
                  {['hu', 'en', 'de'].map(lang => (
                    <div key={lang}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {lang.toUpperCase()} {field === 'fullDescription' ? '(Description)' : ''}
                      </label>
                      {field === 'fullDescription' ? (
                        <textarea
                          value={formData[field][lang]}
                          onChange={(e) => handleInputChange(field, lang, e.target.value)}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          rows={4}
                          required={lang === 'hu'}
                        />
                      ) : (
                        <input
                          type="text"
                          value={formData[field][lang]}
                          onChange={(e) => handleInputChange(field, lang, e.target.value)}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required={lang === 'hu'}
                        />
                      )}
                    </div>
                  ))}
                </div>
              ))}

              {/* Form Actions */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  {editingCharacter ? 'Update Character' : 'Add Character'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Characters List */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">
              Characters ({characters ? Object.keys(characters).length : 0})
            </h2>
          </div>

          {loading ? (
            <div className="p-6 text-center text-gray-600">
              Loading characters...
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {characters && Object.entries(characters).map(([id, character]) => {
                console.log('🔍 Admin character debug:', character);
                console.log('🔍 Character name field:', character.name);
                console.log('🔍 Character name type:', typeof character.name);
                
                const categoryInfo = categoryOptions.find(c => c.value === character.category) || categoryOptions[0];
                
                return (
                  <div key={id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {character.image && (
                          <img
                            src={character.image}
                            alt={getCharacterName(character)}
                            className="w-16 h-16 rounded-lg object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        )}
                        
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {getCharacterName(character)}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {getCharacterRole(character)}
                          </p>
                          <div className="flex items-center mt-1">
                            <span
                              className="inline-block w-3 h-3 rounded-full mr-2"
                              style={{ backgroundColor: categoryInfo.color }}
                            />
                            <span className="text-sm font-medium" style={{ color: categoryInfo.color }}>
                              {categoryInfo.label}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button
                          onClick={() => startEdit({ ...character, id })}
                          className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded text-sm font-medium transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(id, { hu: getCharacterName(character) })}
                          className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded text-sm font-medium transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {(!characters || Object.keys(characters).length === 0) && (
                <div className="p-6 text-center text-gray-600">
                  No characters found. Add your first character!
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminCharacters;