'use client';

import { createContext, useContext, useEffect } from 'react';

const ThemeContext = createContext();

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export function ThemeProvider({ children, story = 'default' }) {
  // Theme configuration for each story
  const themes = {
    corvinus: {
      name: 'corvinus',
      displayName: 'Mátyás Király',
      primaryColor: '#fafaf9', // Marble white
      secondaryColor: '#1c1917', // Black stone
      accentColor: '#d97706', // Gold
      successColor: '#ef4444', // Red
      textPrimary: '#2C1810', // Dark brown
      gradient: 'linear-gradient(135deg, #8B4513, #D2691E)',
      atmosphere: 'medieval'
    },
    areopolis: {
      name: 'areopolis',
      displayName: 'Areopolis',
      primaryColor: '#2E8B57', // Sea green
      secondaryColor: '#000000', // Forest green
      accentColor: '#32CD32', // Lime green
      successColor: '#228B22', // Forest green
      textPrimary: '#1C4A2B', // Dark forest green
      gradient: 'linear-gradient(135deg, #2E8B57, #228B22)',
      atmosphere: 'natural'
    },
    patara: {
      name: 'patara',
      displayName: 'Tatai Patara',
      primaryColor: '#fafaf9', // Stone-50 (háttér)
      secondaryColor: '#1c1917', // Stone-900 (szöveg)
      accentColor: '#6D4C41', // Természetes fa barna (secondary gombok)
      successColor: '#3E2723', // Sötét dió barna (main gombok)
      textPrimary: '#1c1917', // Stone-900
      buttonTextGold: '#FFD700', // Arany szöveg főgombokhoz
      buttonTextLight: '#F5F5DC', // Bézs szöveg secondary gombokhoz
      gradient: 'linear-gradient(135deg, #fafaf9, #e7e5e4)',
      atmosphere: 'wooden'
    },
    default: {
      name: 'default',
      displayName: 'Castle Explorer',
      primaryColor: '#fafaf9', // Stone-50
      secondaryColor: '#1c1917', // Stone-900
      accentColor: '#d97706', // Amber-600
      successColor: '#ef4444', // Red-500
      textPrimary: '#1c1917', // Stone-900
      gradient: 'linear-gradient(135deg, #fafaf9, #e7e5e4)',
      atmosphere: 'neutral'
    }
  };

  const currentTheme = themes[story] || themes.default;

  useEffect(() => {
    // Apply theme to document root
    const root = document.documentElement;
    
    // Set theme data attribute
    root.setAttribute('data-theme', currentTheme.name);
    
    // Set CSS custom properties
    root.style.setProperty('--theme-primary', currentTheme.primaryColor);
    root.style.setProperty('--theme-secondary', currentTheme.secondaryColor);
    root.style.setProperty('--theme-accent', currentTheme.accentColor);
    root.style.setProperty('--theme-success', currentTheme.successColor);
    root.style.setProperty('--theme-text-primary', currentTheme.textPrimary);
    root.style.setProperty('--theme-gradient', currentTheme.gradient);
    
    // Patara-specifikus szövegszínek
    if (currentTheme.buttonTextGold) {
      root.style.setProperty('--theme-button-text-gold', currentTheme.buttonTextGold);
    }
    if (currentTheme.buttonTextLight) {
      root.style.setProperty('--theme-button-text-light', currentTheme.buttonTextLight);
    }
    
    // Cleanup function to reset theme
    return () => {
      root.removeAttribute('data-theme');
      root.style.removeProperty('--theme-primary');
      root.style.removeProperty('--theme-secondary');
      root.style.removeProperty('--theme-accent');
      root.style.removeProperty('--theme-success');
      root.style.removeProperty('--theme-text-primary');
      root.style.removeProperty('--theme-gradient');
    };
  }, [currentTheme]);

  return (
    <ThemeContext.Provider value={currentTheme}>
      {children}
    </ThemeContext.Provider>
  );
}