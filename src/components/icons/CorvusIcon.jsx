'use client';

import React from 'react';

const CorvusIcon = ({ 
  size = 48, 
  className = '', 
  showBackground = true,
  variant = 'default' // 'default', 'simple', 'large'
}) => {
  
  if (variant === 'simple') {
    return (
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 32 32" 
        width={size} 
        height={size}
        className={className}
      >
        <defs>
          <linearGradient id={`ravenGrad-${size}`} x1="20%" y1="10%" x2="80%" y2="90%">
            <stop offset="0%" style={{stopColor:'#2c3e50'}}/>
            <stop offset="60%" style={{stopColor:'#1a252f'}}/>
            <stop offset="100%" style={{stopColor:'#0f1419'}}/>
          </linearGradient>
          <linearGradient id={`ringGrad-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{stopColor:'#ffd700'}}/>
            <stop offset="100%" style={{stopColor:'#f39c12'}}/>
          </linearGradient>
        </defs>
        
        {showBackground && (
          <rect x="0" y="0" width="32" height="32" fill="#f8f9fa" rx="4"/>
        )}
        
        <ellipse cx="18" cy="16" rx="6" ry="4" fill={`url(#ravenGrad-${size})`}/>
        <ellipse cx="11" cy="12" rx="3" ry="2.5" fill={`url(#ravenGrad-${size})`}/>
        <path d="M 8 12 L 4 11 L 5 13 L 8 13.5 Z" fill="#4a4a4a"/>
        <circle cx="10" cy="11.5" r="0.7" fill="#ffffff"/>
        <circle cx="10.2" cy="11.5" r="0.4" fill="#000000"/>
        <path d="M 20 14 Q 24 12 25 16 Q 22 18 20 17 Z" fill="#1a252f"/>
        <circle cx="3" cy="12" r="1.5" fill="none" stroke={`url(#ringGrad-${size})`} strokeWidth="0.8"/>
        <circle cx="3" cy="12" r="0.6" fill="#e74c3c"/>
      </svg>
    );
  }

  if (variant === 'large') {
    return (
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 200 200" 
        width={size} 
        height={size}
        className={className}
      >
        <defs>
          <linearGradient id={`ravenBodyGrad-${size}`} x1="20%" y1="10%" x2="80%" y2="90%">
            <stop offset="0%" style={{stopColor:'#34495e'}}/>
            <stop offset="40%" style={{stopColor:'#2c3e50'}}/>
            <stop offset="80%" style={{stopColor:'#1a252f'}}/>
            <stop offset="100%" style={{stopColor:'#0f1419'}}/>
          </linearGradient>
          
          <radialGradient id={`ringGradLarge-${size}`} cx="50%" cy="30%" r="70%">
            <stop offset="0%" style={{stopColor:'#ffed4a'}}/>
            <stop offset="50%" style={{stopColor:'#ffd700'}}/>
            <stop offset="100%" style={{stopColor:'#f39c12'}}/>
          </radialGradient>
          
          <radialGradient id={`gemGradLarge-${size}`} cx="30%" cy="30%" r="70%">
            <stop offset="0%" style={{stopColor:'#ff6b6b'}}/>
            <stop offset="50%" style={{stopColor:'#e74c3c'}}/>
            <stop offset="100%" style={{stopColor:'#c0392b'}}/>
          </radialGradient>
          
          <filter id={`dropShadow-${size}`} x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="2" dy="3" stdDeviation="4" floodColor="#000000" floodOpacity="0.3"/>
          </filter>
        </defs>
        
        <ellipse cx="110" cy="100" rx="35" ry="25" fill={`url(#ravenBodyGrad-${size})`} filter={`url(#dropShadow-${size})`}/>
        <ellipse cx="105" cy="95" rx="20" ry="15" fill="#3d566e" opacity="0.5"/>
        <ellipse cx="70" cy="75" rx="16" ry="14" fill={`url(#ravenBodyGrad-${size})`}/>
        
        <path d="M 54 75 Q 35 72 30 75 Q 35 78 40 80 Q 50 82 54 85 Z" 
              fill="#4a4a4a" stroke="#2c2c2c" strokeWidth="1"/>
        
        <circle cx="65" cy="72" r="3" fill="#ffffff"/>
        <circle cx="66" cy="72" r="2.2" fill="#1a1a1a"/>
        <circle cx="67" cy="71" r="1" fill="#ffffff"/>
        
        <path d="M 120 90 Q 145 80 155 95 Q 150 115 135 118 Q 125 105 120 90 Z" 
              fill="#2c3e50" opacity="0.95"/>
        
        <g transform="translate(15, 65)">
          <circle cx="10" cy="10" r="7" fill="none" stroke={`url(#ringGradLarge-${size})`} strokeWidth="2.5"/>
          <circle cx="10" cy="10" r="4.5" fill="none" stroke={`url(#ringGradLarge-${size})`} strokeWidth="1.5"/>
          <circle cx="10" cy="10" r="2.5" fill={`url(#gemGradLarge-${size})`}/>
          <circle cx="9" cy="9" r="1.2" fill="#ff9999" opacity="0.8"/>
        </g>
      </svg>
    );
  }

  // Default variant - realistic raven facing right
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 100 100" 
      width={size} 
      height={size}
      className={className}
    >
      <defs>
        <linearGradient id={`ravenGradient-${size}`} x1="20%" y1="10%" x2="80%" y2="90%">
          <stop offset="0%" style={{stopColor:'#2c3e50'}}/>
          <stop offset="60%" style={{stopColor:'#1a252f'}}/>
          <stop offset="100%" style={{stopColor:'#0f1419'}}/>
        </linearGradient>
        
        <linearGradient id={`ringGradient-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{stopColor:'#ffd700'}}/>
          <stop offset="50%" style={{stopColor:'#ffed4a'}}/>
          <stop offset="100%" style={{stopColor:'#f39c12'}}/>
        </linearGradient>
        
        <filter id={`shadow-${size}`} x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.25"/>
        </filter>
      </defs>
      
      {/* Raven's main body - sleeker, more elongated */}
      <ellipse cx="55" cy="50" rx="18" ry="12" fill={`url(#ravenGradient-${size})`} filter={`url(#shadow-${size})`}/>
      
      {/* Raven's chest/breast - lighter area */}
      <ellipse cx="52" cy="48" rx="12" ry="8" fill="#34495e" opacity="0.6"/>
      
      {/* Raven's head - more proportional */}
      <ellipse cx="35" cy="38" rx="8" ry="7" fill={`url(#ravenGradient-${size})`}/>
      
      {/* Raven's beak - pointing right, more realistic */}
      <path d="M 27 38 Q 18 36 15 38 Q 18 40 27 42 Z" fill="#4a4a4a" stroke="#2c2c2c" strokeWidth="0.5"/>
      
      {/* Raven's eye - looking right */}
      <circle cx="32" cy="36" r="1.5" fill="#ffffff"/>
      <circle cx="32.5" cy="36" r="1" fill="#000000"/>
      <circle cx="33" cy="35.5" r="0.3" fill="#ffffff"/>
      
      {/* Raven's wing - more realistic feather pattern */}
      <path d="M 60 45 Q 72 40 75 50 Q 70 58 62 55 Q 58 50 60 45 Z" fill="#1a252f" opacity="0.9"/>
      
      {/* Wing feather details */}
      <path d="M 65 47 Q 70 45 72 50 Q 68 53 65 51 Z" fill="#0f1419" opacity="0.8"/>
      
      {/* Raven's tail feathers - more natural */}
      <path d="M 70 55 Q 82 58 85 65 Q 80 68 72 65 Q 68 60 70 55 Z" fill={`url(#ravenGradient-${size})`}/>
      
      {/* The Royal Ring in the beak */}
      <g transform="translate(8, 35)">
        <circle cx="5" cy="5" r="3.5" fill="none" stroke={`url(#ringGradient-${size})`} strokeWidth="1.2"/>
        <circle cx="5" cy="5" r="2.2" fill="none" stroke={`url(#ringGradient-${size})`} strokeWidth="0.6"/>
        <circle cx="5" cy="5" r="1.2" fill="#e74c3c"/>
        <circle cx="4.5" cy="4.5" r="0.4" fill="#ff9999" opacity="0.8"/>
      </g>
      
      {/* Subtle highlights */}
      <ellipse cx="33" cy="35" rx="2.5" ry="1.5" fill="#ffffff" opacity="0.15"/>
      <ellipse cx="50" cy="45" rx="8" ry="4" fill="#ffffff" opacity="0.1"/>
    </svg>
  );
};

export default CorvusIcon;
