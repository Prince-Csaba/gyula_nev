'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { collection, getDocs, doc, getDoc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { appDB } from '../lib/firebase-config';

const CharacterContext = createContext({});

export const useCharacters = () => {
  const context = useContext(CharacterContext);
  if (!context) {
    throw new Error('useCharacters must be used within a CharacterProvider');
  }
  return context;
};

export const CharacterProvider = ({ children }) => {
  const [characters, setCharacters] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetch, setLastFetch] = useState(null);

  const normalizeImagePath = useCallback((imageValue) => {
    if (typeof imageValue !== 'string') return imageValue;

    const trimmed = imageValue.trim();
    if (!trimmed) return '';

    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
      return trimmed;
    }

    if (trimmed.startsWith('images/')) {
      return `/${trimmed}`;
    }

    if (trimmed.startsWith('characters/')) {
      return `/images/${trimmed}`;
    }

    return `/images/characters/${trimmed}`;
  }, []);

  const normalizeCharacterData = useCallback((characterData) => {
    if (!characterData || typeof characterData !== 'object') {
      return characterData;
    }

    return {
      ...characterData,
      image: normalizeImagePath(characterData.image)
    };
  }, [normalizeImagePath]);

  // Cache duration in milliseconds (30 minutes)
  const CACHE_DURATION = 30 * 60 * 1000;
  const CACHE_VERSION = '2';

  // Check if cache is still valid
  const isCacheValid = useCallback(() => {
    if (!lastFetch) return false;
    return Date.now() - lastFetch < CACHE_DURATION;
  }, [lastFetch]);

  // Load characters from localStorage cache
  const loadFromCache = useCallback(() => {
    try {
      const cached = localStorage.getItem('characters_cache');
      const cacheTime = localStorage.getItem('characters_cache_time');
      const cacheVersion = localStorage.getItem('characters_cache_version');
      
      if (cached && cacheTime) {
        if (cacheVersion !== CACHE_VERSION) {
          return false;
        }

        const cacheAge = Date.now() - parseInt(cacheTime);
        if (cacheAge < CACHE_DURATION) {
          const parsedCharacters = JSON.parse(cached);
          setCharacters(parsedCharacters);
          setLastFetch(parseInt(cacheTime));
          return true;
        }
      }
    } catch (error) {
      console.error('Error loading characters from cache:', error);
    }
    return false;
  }, [CACHE_DURATION, CACHE_VERSION]);

  // Save characters to localStorage cache
  const saveToCache = useCallback((charactersData) => {
    try {
      const now = Date.now();
      localStorage.setItem('characters_cache', JSON.stringify(charactersData));
      localStorage.setItem('characters_cache_time', now.toString());
      localStorage.setItem('characters_cache_version', CACHE_VERSION);
      setLastFetch(now);
    } catch (error) {
      console.error('Error saving characters to cache:', error);
    }
  }, [CACHE_VERSION]);

  // Fetch all characters from database
  const fetchAllCharacters = useCallback(async () => {
    setLoading(true);
    setError(null);
    console.log('🔥 Starting to fetch characters from database...');
    console.log('🔥 appDB object:', appDB);
    console.log('🔥 appDB type:', typeof appDB);

    try {
      console.log('🔥 Creating collection reference for "characters"...');
      const charactersRef = collection(appDB, 'characters');
      console.log('🔥 Characters reference created:', charactersRef);
      console.log('🔥 Collection path:', charactersRef.path);
      console.log('🔥 Collection id:', charactersRef.id);
      
      console.log('🔥 Attempting to get documents from collection...');
      const querySnapshot = await getDocs(charactersRef);
      console.log('🔥 Query snapshot received:', querySnapshot);
      console.log('🔥 Query snapshot size:', querySnapshot.size);
      console.log('🔥 Query snapshot empty:', querySnapshot.empty);
      console.log('🔥 Query snapshot docs:', querySnapshot.docs);
      
      if (querySnapshot.empty) {
        console.log('⚠️ No documents found in characters collection!');
        console.log('⚠️ Possible issues:');
        console.log('   - Collection name mismatch');
        console.log('   - Database permissions');
        console.log('   - Wrong database connection');
        console.log('   - Collection does not exist');
      }
      
      const charactersData = {};
      querySnapshot.forEach((docSnap) => {
        console.log('🔥 Processing document:', docSnap.id);
        const data = docSnap.data();
        console.log('🔥 Document data:', data);
        charactersData[docSnap.id] = normalizeCharacterData({ id: docSnap.id, ...data });
        console.log('🔥 Added character to results:', docSnap.id, data.name);
      });

      console.log('🔥 Final characters data object:', charactersData);
      console.log('🔥 Total characters loaded:', Object.keys(charactersData).length);
      
      setCharacters(charactersData);
      saveToCache(charactersData);
      
      console.log(`✅ Successfully completed fetch. Characters count: ${Object.keys(charactersData).length}`);
    } catch (err) {
      console.error('❌ Error fetching characters:', err);
      console.error('❌ Error message:', err.message);
      console.error('❌ Error code:', err.code);
      console.error('❌ Full error object:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [saveToCache]);

  // Get characters by category
  const getCharactersByCategory = useCallback((category) => {
    return Object.values(characters).filter(char => char.category === category);
  }, [characters]);

  // Get single character by ID
  const getCharacterById = useCallback((id) => {
    if (characters[id]) {
      return characters[id];
    }
    return null;
  }, [characters]);

  // Get character with detailed data (for game usage)
  const getCharacterForGame = useCallback(async (characterId) => {
    // First try from memory
    if (characters[characterId]) {
      return characters[characterId];
    }

    // If not in memory, fetch from database
    try {
      const characterDoc = await getDoc(doc(appDB, 'characters', characterId));
      if (characterDoc.exists()) {
        const characterData = normalizeCharacterData({ id: characterDoc.id, ...characterDoc.data() });
        
        // Update local state with new character
        setCharacters(prev => ({
          ...prev,
          [characterId]: characterData
        }));
        
        return characterData;
      }
    } catch (error) {
      console.error('Error fetching character for game:', error);
    }
    
    return null;
  }, [characters]);

  // Smart loading: Load from cache first, then fetch if needed
  const loadCharacters = useCallback(async (forceRefresh = false) => {
    console.log('🔥 loadCharacters called with forceRefresh:', forceRefresh);
    console.log('🔥 Current cache validity:', isCacheValid());
    
    if (!forceRefresh && isCacheValid()) {
      console.log('✅ Using cached character data');
      return;
    }

    console.log('🔥 Attempting to load from localStorage cache...');
    if (!forceRefresh && loadFromCache()) {
      console.log('✅ Loaded characters from localStorage cache');
      return;
    }

    console.log('🔥 Cache miss or force refresh - fetching from database...');
    await fetchAllCharacters();
  }, [isCacheValid, loadFromCache, fetchAllCharacters]);

  // Initialize characters on mount
  useEffect(() => {
    console.log('🔥 CharacterProvider initialized, starting to load characters...');
    console.log('🔥 Firebase appDB:', appDB);
    loadCharacters();
  }, [loadCharacters]);

  // Get characters grouped by category for the characters page
  const getGroupedCharacters = useCallback(() => {
    const grouped = {
      hungarian: [],
      ottoman: [],
      western: []
    };

    const parseOrderValue = (value) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : null;
    };

    console.log('🔥 Grouping characters. Total characters:', Object.keys(characters).length);
    console.log('🔥 Raw characters data:', characters);

    Object.values(characters).forEach(character => {
      console.log('🔥 Processing character:', character.name, 'category field:', character.category);
      console.log('🔥 Full character data:', character);
      
      // Make sure we're checking the category field correctly
      const categoryValue = character.category;
      
      if (categoryValue) {
        if (grouped[categoryValue]) {
          grouped[categoryValue].push(character);
          console.log('✅ Added', character.name, 'to category:', categoryValue);
        } else {
          console.log('❌ Unknown category:', categoryValue, 'for character:', character.name);
          console.log('❌ Available categories:', Object.keys(grouped));
        }
      } else {
        console.log('❌ No category field found for character:', character.name);
      }
    });

    Object.keys(grouped).forEach((categoryKey) => {
      grouped[categoryKey].sort((a, b) => {
        const aOrder = parseOrderValue(a?.order);
        const bOrder = parseOrderValue(b?.order);

        if (aOrder !== null && bOrder !== null) {
          return aOrder - bOrder;
        }

        if (aOrder !== null) return -1;
        if (bOrder !== null) return 1;

        // Keep relative order for items without explicit order.
        return 0;
      });
    });

    console.log('🔥 Final grouped result:', grouped);
    console.log('🔥 Hungarian characters:', grouped.hungarian.length);
    console.log('🔥 Ottoman characters:', grouped.ottoman.length);  
    console.log('🔥 Western characters:', grouped.western.length);
    
    return grouped;
  }, [characters]);

  const clearCache = useCallback(() => {
    localStorage.removeItem('characters_cache');
    localStorage.removeItem('characters_cache_time');
    localStorage.removeItem('characters_cache_version');
    setLastFetch(null);
    setCharacters({});
  }, []);

  // Add a new character
  const addCharacter = useCallback(async (characterData) => {
    try {
      setLoading(true);
      setError(null);

      // Add to Firestore
      const normalizedCharacterData = normalizeCharacterData(characterData);

      const charactersRef = collection(appDB, 'characters');
      const docRef = await addDoc(charactersRef, normalizedCharacterData);
      
      // Update local state
      setCharacters(prev => ({
        ...prev,
        [docRef.id]: { ...normalizedCharacterData, id: docRef.id }
      }));

      // Update cache
      updateCache({
        ...characters,
        [docRef.id]: { ...normalizedCharacterData, id: docRef.id }
      });

      return docRef.id;
    } catch (error) {
      console.error('Error adding character:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [characters]);

  // Update an existing character
  const updateCharacter = useCallback(async (characterId, characterData) => {
    try {
      setLoading(true);
      setError(null);

      // Update in Firestore
      const normalizedCharacterData = normalizeCharacterData(characterData);

      const characterRef = doc(appDB, 'characters', characterId);
      await updateDoc(characterRef, normalizedCharacterData);
      
      // Update local state
      setCharacters(prev => ({
        ...prev,
        [characterId]: { ...prev[characterId], ...normalizedCharacterData }
      }));

      // Update cache
      const updatedCharacters = {
        ...characters,
        [characterId]: { ...characters[characterId], ...normalizedCharacterData }
      };
      updateCache(updatedCharacters);

      return characterId;
    } catch (error) {
      console.error('Error updating character:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [characters, normalizeCharacterData]);

  // Delete a character
  const deleteCharacter = useCallback(async (characterId) => {
    try {
      setLoading(true);
      setError(null);

      // Delete from Firestore
      const characterRef = doc(appDB, 'characters', characterId);
      await deleteDoc(characterRef);
      
      // Update local state
      setCharacters(prev => {
        const newCharacters = { ...prev };
        delete newCharacters[characterId];
        return newCharacters;
      });

      // Update cache
      const updatedCharacters = { ...characters };
      delete updatedCharacters[characterId];
      updateCache(updatedCharacters);

      return true;
    } catch (error) {
      console.error('Error deleting character:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [characters]);

  const value = {
    // Data
    characters,
    loading,
    error,
    
    // Cache info
    lastFetch,
    isCacheValid: isCacheValid(),
    
    // Methods
    loadCharacters,
    fetchAllCharacters,
    getCharactersByCategory,
    getCharacterById,
    getCharacterForGame,
    getGroupedCharacters,
    
    // CRUD operations
    addCharacter,
    updateCharacter,
    deleteCharacter,
    
    // Utils
    clearCache
  };

  return (
    <CharacterContext.Provider value={value}>
      {children}
    </CharacterContext.Provider>
  );
};