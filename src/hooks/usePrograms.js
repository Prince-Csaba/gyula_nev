'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { appDB } from '../lib/firebase-config';

/**
 * Custom hook to manage programs data from Firestore
 * @param {string} selectedDay - Filter programs by day ('friday', 'saturday', 'sunday', 'all')
 * @param {string} selectedCategory - Filter programs by category ('combat', 'culture', 'family', 'military-tech', 'all')
 */
export function usePrograms(selectedDay = 'all', selectedCategory = 'all') {
  const [programs, setPrograms] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch programs from Firestore
  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        setLoading(true);
        
        // Simple query without compound indexes
        let programsQuery = collection(appDB, 'programs');
        
        // Add day filter if not 'all'  
        if (selectedDay !== 'all') {
          programsQuery = query(programsQuery, where('day', '==', selectedDay));
        }

        const programsSnapshot = await getDocs(programsQuery);
        let programsData = programsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // Sort client-side to avoid compound index requirement
        programsData = programsData.sort((a, b) => {
          // First sort by date
          const dateA = new Date(a.date || '2026-06-06');
          const dateB = new Date(b.date || '2026-06-06');
          if (dateA.getTime() !== dateB.getTime()) {
            return dateA.getTime() - dateB.getTime();
          }
          
          // Then sort by startTime
          const timeA = a.startTime || '00:00';
          const timeB = b.startTime || '00:00';
          return timeA.localeCompare(timeB);
        });

        setPrograms(programsData);
        setError(null);
      } catch (err) {
        console.error('Error fetching programs:', err);
        setError(err);
        
        // Fallback to empty array on error
        setPrograms([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPrograms();
  }, [selectedDay]);

  // Fetch locations from Firestore
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const locationsSnapshot = await getDocs(collection(appDB, 'locations'));
        const locationsData = locationsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setLocations(locationsData);
      } catch (err) {
        console.error('Error fetching locations:', err);
        setLocations([]);
      }
    };

    fetchLocations();
  }, []);

  // Filter programs by category (client-side filtering for better UX)
  const filteredPrograms = useMemo(() => {
    if (selectedCategory === 'all') {
      return programs;
    }
    return programs.filter(program => (program.category || 'default') === selectedCategory);
  }, [programs, selectedCategory]);

  // Helper function to get location data by ID
  const getLocationById = (locationId) => {
    return locations.find(location => location.id === locationId);
  };

  // Get unique days from programs
  const availableDays = useMemo(() => {
    const days = [...new Set(programs.map(program => program.day).filter(Boolean))];
    return days.sort((a, b) => {
      const dayOrder = { friday: 0, saturday: 1, sunday: 2 };
      return dayOrder[a] - dayOrder[b];
    });
  }, [programs]);

  // Get unique categories from programs
  const availableCategories = useMemo(() => {
    return [...new Set(programs.map(program => program.category).filter(Boolean))];
  }, [programs]);

  // Get programs for a specific day
  const getProgramsByDay = (day) => {
    return programs.filter(program => program.day === day);
  };

  // Helper function to determine current day based on date
  const getCurrentDay = () => {
    const today = new Date();
    const eventStartDate = new Date('2026-06-06'); // June 6, 2026 (Friday)
    const eventEndDate = new Date('2026-06-08'); // June 8, 2026 (Sunday)

    if (today < eventStartDate) {
      return 'friday'; // Event hasn't started yet, show first day
    } else if (today > eventEndDate) {
      return 'friday'; // Event has ended, show first day
    } else {
      // Event is ongoing, determine current day
      const dayDiff = Math.floor((today - eventStartDate) / (1000 * 60 * 60 * 24));
      switch (dayDiff) {
        case 0: return 'friday';
        case 1: return 'saturday';
        case 2: return 'sunday';
        default: return 'friday';
      }
    }
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    switch(category) {
      case 'combat': return '⚔️';
      case 'culture': return '🎻';
      case 'family': return '🧸';
      case 'military-tech': return '🛡️';
      default: return '📅';
    }
  };

  // Get category color classes
  const getCategoryColor = (category) => {
    switch(category) {
      case 'combat': return 'bg-red-600 border-red-500 text-red-100';
      case 'culture': return 'bg-purple-600 border-purple-500 text-purple-100';
      case 'family': return 'bg-green-600 border-green-500 text-green-100';
      case 'military-tech': return 'bg-blue-600 border-blue-500 text-blue-100';
      default: return 'bg-amber-600 border-amber-500 text-amber-100';
    }
  };

  return {
    programs: filteredPrograms,
    allPrograms: programs,
    locations,
    loading,
    error,
    availableDays,
    availableCategories,
    getLocationById,
    getProgramsByDay,
    getCurrentDay,
    getCategoryIcon,
    getCategoryColor
  };
}