'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './CentralAuthContext';

// Difficulty Context
export const DifficultyContext = createContext({
  difficulty: 'normal',
  setDifficulty: () => {},
});

// Difficulty Provider Component
export function DifficultyProvider({ children }) {
  const { userProfile, updateUserDifficulty, loading: authLoading } = useAuth();
  const [difficulty, setDifficultyState] = useState('normal');

  // Initialize difficulty from user profile or localStorage
  useEffect(() => {
    if (authLoading) return;
    
    let initialDifficulty = 'normal';
    
    if (userProfile?.difficulty) {
      // User is logged in and has difficulty in profile
      initialDifficulty = userProfile.difficulty;
    } else {
      // Check localStorage for non-logged-in users or as fallback
      const savedDifficulty = localStorage.getItem('difficulty');
      if (savedDifficulty && (savedDifficulty === 'normal' || savedDifficulty === 'extra')) {
        initialDifficulty = savedDifficulty;
      }
    }
    
    setDifficultyState(initialDifficulty);
  }, [userProfile, authLoading]);

  const setDifficulty = async (newDifficulty) => {
    setDifficultyState(newDifficulty);
    
    // Save to database and/or localStorage
    if (updateUserDifficulty) {
      try {
        await updateUserDifficulty(newDifficulty);
      } catch (error) {
        console.error('Failed to save difficulty:', error);
        // Revert state on error
        setDifficultyState(difficulty);
      }
    }
  };
  
  return (
    <DifficultyContext.Provider value={{
      difficulty,
      setDifficulty,
    }}>
      {children}
    </DifficultyContext.Provider>
  );
}

// Hook to use difficulty context
export function useDifficulty() {
  const context = useContext(DifficultyContext);
  if (!context) {
    throw new Error('useDifficulty must be used within a DifficultyProvider');
  }
  return context;
}