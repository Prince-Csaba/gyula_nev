// Example of theme-aware component styles
// You can use these classes throughout your universal components

export const themeAwareStyles = {
  // Primary button that adapts to current theme
  primaryButton: "px-6 py-3 font-semibold rounded-lg transition-all duration-200 bg-succ hover:opacity-90",
  
  // Container with theme gradient background  
  gradientContainer: "min-h-screen theme-gradient",
  
  // Text that uses theme colors
  themeText: "text-sec",
  
  // Background using theme primary
  themeBg: "bg-pri",
  
  // Card with theme-aware styling
  themeCard: "bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow",
  
  // Navigation bar theme styling
  themeNav: "bg-pri border-b border-gold border-opacity-60"
};

// Example usage in components:
/*
import { useTheme } from '../contexts/ThemeContext';
import { themeAwareStyles } from './themeStyles';

function MyComponent() {
  const theme = useTheme();
  
  return (
    <div className={`${themeAwareStyles.gradientContainer} p-6`}>
      <h1 className={themeAwareStyles.themeText}>
        Welcome to {theme.displayName}
      </h1>
      <button className={themeAwareStyles.primaryButton}>
        Start Adventure
      </button>
      <div 
        className="p-4 rounded-lg"
        style={{ backgroundColor: theme.primaryColor }}
      >
        Custom styled content
      </div>
    </div>
  );
}
*/