'use client';

import { useState, useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { useAuth } from '../contexts/CentralAuthContext';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { centralDB } from '../lib/firebase-config';

export const useFavorites = (event = 'patara') => {
  const { user } = useAuth();
  const [localFavorites, setLocalFavorites] = useLocalStorage(`favorites_${event}`, []);
  const [userFavorites, setUserFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load user favorites from Firebase when user is logged in
  useEffect(() => {
    const loadUserFavorites = async () => {
      if (user && user.uid) {
        try {
          setLoading(true);
          const userRef = doc(centralDB, 'users', user.uid);
          const userSnap = await getDoc(userRef);
          
          if (userSnap.exists()) {
            const userData = userSnap.data();
            const favorites = userData.favorites || {};
            setUserFavorites(favorites[event] || []);
          }
        } catch (error) {
          console.error('Error loading user favorites:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadUserFavorites();
  }, [user, event]);

  // Get all favorites (local + user)
  const getAllFavorites = () => {
    if (user) {
      return userFavorites;
    }
    return localFavorites;
  };

  // Check if item is favorited
  const isFavorited = (itemId) => {
    const favorites = getAllFavorites();
    return favorites.includes(itemId);
  };

  // Add to favorites
  const addToFavorites = async (itemId) => {
    if (user) {
      // Save to Firebase
      try {
        const userRef = doc(centralDB, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const userData = userSnap.data();
          const favorites = userData.favorites || {};
          const eventFavorites = favorites[event] || [];
          
          if (!eventFavorites.includes(itemId)) {
            const updatedFavorites = {
              ...favorites,
              [event]: [...eventFavorites, itemId]
            };
            
            await updateDoc(userRef, { favorites: updatedFavorites });
            setUserFavorites([...eventFavorites, itemId]);
          }
        } else {
          // Create user document with favorites
          await setDoc(userRef, {
            favorites: { [event]: [itemId] }
          }, { merge: true });
          setUserFavorites([itemId]);
        }
      } catch (error) {
        console.error('Error adding to user favorites:', error);
      }
    } else {
      // Save locally (1-2 weeks expiry handled by useLocalStorage)
      if (!localFavorites.includes(itemId)) {
        setLocalFavorites([...localFavorites, itemId]);
      }
    }
  };

  // Remove from favorites
  const removeFromFavorites = async (itemId) => {
    if (user) {
      // Remove from Firebase
      try {
        const userRef = doc(centralDB, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const userData = userSnap.data();
          const favorites = userData.favorites || {};
          const eventFavorites = favorites[event] || [];
          
          const updatedFavorites = {
            ...favorites,
            [event]: eventFavorites.filter(id => id !== itemId)
          };
          
          await updateDoc(userRef, { favorites: updatedFavorites });
          setUserFavorites(eventFavorites.filter(id => id !== itemId));
        }
      } catch (error) {
        console.error('Error removing from user favorites:', error);
      }
    } else {
      // Remove locally
      setLocalFavorites(localFavorites.filter(id => id !== itemId));
    }
  };

  // Toggle favorite
  const toggleFavorite = async (itemId) => {
    if (isFavorited(itemId)) {
      await removeFromFavorites(itemId);
    } else {
      await addToFavorites(itemId);
    }
  };

  // Get favorites count
  const getFavoritesCount = () => {
    return getAllFavorites().length;
  };

  // Sync local favorites to user account when they log in
  const syncLocalToUser = async () => {
    if (user && localFavorites.length > 0) {
      try {
        const userRef = doc(centralDB, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const userData = userSnap.data();
          const favorites = userData.favorites || {};
          const eventFavorites = favorites[event] || [];
          
          // Merge local favorites with user favorites
          const mergedFavorites = [...new Set([...eventFavorites, ...localFavorites])];
          
          const updatedFavorites = {
            ...favorites,
            [event]: mergedFavorites
          };
          
          await updateDoc(userRef, { favorites: updatedFavorites });
          setUserFavorites(mergedFavorites);
          
          // Clear local favorites after sync
          setLocalFavorites([]);
        }
      } catch (error) {
        console.error('Error syncing favorites:', error);
      }
    }
  };

  // Auto-sync when user logs in
  useEffect(() => {
    if (user && localFavorites.length > 0) {
      syncLocalToUser();
    }
  }, [user]);

  return {
    favorites: getAllFavorites(),
    isFavorited,
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    getFavoritesCount,
    loading,
    syncLocalToUser
  };
};