'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';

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

  // Mock implementation for testing
  const getGroupedCharacters = useCallback(() => {
    return {
      hungarian: [],
      ottoman: [],
      western: []
    };
  }, []);

  const getCharacterById = useCallback((id) => {
    return null;
  }, []);

  const getCharacterForGame = useCallback(async (characterId) => {
    return null;
  }, []);

  const loadCharacters = useCallback(async (forceRefresh = false) => {
    // Mock implementation
  }, []);

  const value = {
    characters,
    loading,
    error,
    getGroupedCharacters,
    getCharacterById,
    getCharacterForGame,
    loadCharacters,
    isCacheValid: false,
    clearCache: () => {}
  };

  return (
    <CharacterContext.Provider value={value}>
      {children}
    </CharacterContext.Provider>
  );
};