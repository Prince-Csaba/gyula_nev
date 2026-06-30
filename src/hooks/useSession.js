'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/CentralAuthContext';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export function useSession() {
  const [sessionId, setSessionId] = useState(null);
  const [sessionValid, setSessionValid] = useState(false);
  const { user } = useAuth();

  // Generate a unique session ID
  const generateSessionId = () => {
    return 'anon_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  };

  // Create or get existing anonymous session
  const createAnonymousSession = () => {
    const existingSession = localStorage.getItem('anonymousSession');
    
    if (existingSession) {
      try {
        const session = JSON.parse(existingSession);
        const sessionDate = new Date(session.timestamp);
        const now = new Date();
        const hoursDiff = (now - sessionDate) / (1000 * 60 * 60);
        
        // Session valid for 1 hour
        if (hoursDiff < 1) {
          setSessionId(session.sessionId);
          setSessionValid(true);
          return session.sessionId;
        } else {
          // Session expired, remove it
          localStorage.removeItem('anonymousSession');
          localStorage.removeItem('anonymousProgress');
        }
      } catch (error) {
        console.error('Error parsing anonymous session:', error);
        localStorage.removeItem('anonymousSession');
        localStorage.removeItem('anonymousProgress');
      }
    }
    
    // Create new session
    const newSessionId = generateSessionId();
    const sessionData = {
      sessionId: newSessionId,
      timestamp: new Date().toISOString(),
      progress: {}
    };
    
    localStorage.setItem('anonymousSession', JSON.stringify(sessionData));
    setSessionId(newSessionId);
    setSessionValid(true);
    return newSessionId;
  };

  // Save progress for anonymous users
  const saveAnonymousProgress = (collection, pageNumber, data = {}) => {
    if (!user && sessionId) {
      try {
        const existingProgress = localStorage.getItem('anonymousProgress');
        const progress = existingProgress ? JSON.parse(existingProgress) : {};
        
        if (!progress[collection]) {
          progress[collection] = {};
        }
        
        progress[collection][pageNumber] = {
          timestamp: new Date().toISOString(),
          completed: true,
          ...data
        };
        
        localStorage.setItem('anonymousProgress', JSON.stringify(progress));
      } catch (error) {
        console.error('Error saving anonymous progress:', error);
      }
    }
  };

  // Get progress for anonymous users
  const getAnonymousProgress = (collection, pageNumber = null) => {
    if (!user && sessionId) {
      try {
        const existingProgress = localStorage.getItem('anonymousProgress');
        if (existingProgress) {
          const progress = JSON.parse(existingProgress);
          if (pageNumber) {
            return progress[collection]?.[pageNumber] || null;
          }
          return progress[collection] || {};
        }
      } catch (error) {
        console.error('Error getting anonymous progress:', error);
      }
    }
    return pageNumber ? null : {};
  };

  // Get user session identifier (Firebase UID for logged users, sessionId for anonymous)
  const getUserSessionId = () => {
    return user ? user.uid : sessionId;
  };

  // Initialize session on mount
  useEffect(() => {
    if (user) {
      // User is logged in, use their UID as session
      setSessionId(user.uid);
      setSessionValid(true);
    } else {
      // Anonymous user, create/get session
      createAnonymousSession();
    }
  }, [user]);

  return {
    sessionId,
    sessionValid,
    isAuthenticated: !!user,
    createAnonymousSession,
    saveAnonymousProgress,
    getAnonymousProgress,
    getUserSessionId
  };
}