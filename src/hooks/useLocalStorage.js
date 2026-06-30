'use client';

import { useState, useEffect, useRef } from 'react';

export const useLocalStorage = (key, initialValue, expiryDays = 14) => {
  // State to store our value
  const [storedValue, setStoredValue] = useState(initialValue);
  const [isInitialized, setIsInitialized] = useState(false);
  const initialValueRef = useRef(initialValue);

  // Update ref when initialValue changes
  initialValueRef.current = initialValue;

  // Return a wrapped version of useState's setter function that persists the new value to localStorage.
  const setValue = (value) => {
    try {
      // Allow value to be a function so we have same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      
      // Save state
      setStoredValue(valueToStore);
      
      // Save to local storage with expiry
      if (typeof window !== 'undefined') {
        const now = new Date();
        const expiry = new Date(now.getTime() + (expiryDays * 24 * 60 * 60 * 1000)); // 14 days default
        
        const item = {
          value: valueToStore,
          expiry: expiry.getTime()
        };
        
        window.localStorage.setItem(key, JSON.stringify(item));
      }
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  };

  useEffect(() => {
    // Only run once on mount to avoid infinite loops
    if (isInitialized) return;

    try {
      // Get from local storage by key
      if (typeof window !== 'undefined') {
        const item = window.localStorage.getItem(key);
        
        if (item) {
          const parsedItem = JSON.parse(item);
          
          // Check if expired
          const now = new Date();
          if (now.getTime() > parsedItem.expiry) {
            // Expired - remove from storage and use initial value
            window.localStorage.removeItem(key);
            setStoredValue(initialValueRef.current);
          } else {
            // Still valid - use stored value
            setStoredValue(parsedItem.value);
          }
        } else {
          // No item in storage, use initial value
          setStoredValue(initialValueRef.current);
        }
      } else {
        // No window (SSR), use initial value
        setStoredValue(initialValueRef.current);
      }
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      setStoredValue(initialValueRef.current);
    } finally {
      setIsInitialized(true);
    }
  }, [key, expiryDays]); // Removed initialValue from dependencies

  // Clean up expired items (optional maintenance)
  const cleanupExpiredItems = () => {
    if (typeof window !== 'undefined') {
      const keys = Object.keys(localStorage);
      const now = new Date();
      
      keys.forEach(key => {
        try {
          const item = JSON.parse(localStorage.getItem(key));
          if (item && item.expiry && now.getTime() > item.expiry) {
            localStorage.removeItem(key);
          }
        } catch (error) {
          // Item is not in our format, ignore
        }
      });
    }
  };

  return [storedValue, setValue, cleanupExpiredItems];
};