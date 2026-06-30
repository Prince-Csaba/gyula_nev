'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cinzel } from 'next/font/google';

const cinzel = Cinzel({ 
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap'
});

const IntroAnimation = ({ onComplete }) => {
  const [stage, setStage] = useState(0); // 0: fade-in, 1: text1, 2: text2, 3: text3, 4: complete
  const [isVisible, setIsVisible] = useState(true);
  const [hasPlayed, setHasPlayed] = useState(false);
  const timersRef = useRef([]);

  // Story text - later this will come from database
  const storyText = {
    phase1: {
      main: "Minden a nagypapád régi iránytűjével kezdődött...",
      subtitle: "amiről azt mondta, varázsereje van"
    },
    phase2: {
      main: "Amikor kinyitottad az iránytűt, megtörtént a csoda..."
    },
    phase3: {
      main: "Itt állsz a történelem színpadán, az iránytű vezet.",
      action: "Kattints bárhova a folytatáshoz..."
    }
  };

  // Clear all existing timers
  const clearAllTimers = () => {
    timersRef.current.forEach(timer => clearTimeout(timer));
    timersRef.current = [];
  };

  // Start animation sequence
  const startAnimationSequence = () => {
    clearAllTimers();
    
    const timer1 = setTimeout(() => setStage(1), 2000);      // Start text 1 after 2s
    const timer2 = setTimeout(() => setStage(2), 4500);      // Start text 2 after 4.5s (2.5s interval)
    const timer3 = setTimeout(() => setStage(3), 7000);      // Start text 3 after 7s (2.5s interval)
    
    timersRef.current = [timer1, timer2, timer3];
  };

  useEffect(() => {
    // Check if intro has already played this session
    const introPlayed = sessionStorage.getItem('intro-played');
    if (introPlayed === 'true') {
      setHasPlayed(true);
      onComplete();
      return;
    }

    // Start the animation sequence
    startAnimationSequence();

    return () => {
      clearAllTimers();
    };
  }, [onComplete]);

  const completeIntro = (event) => {
    if (event) event.stopPropagation(); // Prevent event bubbling when called from button
    setIsVisible(false);
    sessionStorage.setItem('intro-played', 'true');
    setTimeout(() => onComplete(), 500);
  };

  const replayIntro = (event) => {
    event.stopPropagation(); // Prevent event bubbling to parent div
    setStage(0);
    setIsVisible(true);
    sessionStorage.removeItem('intro-played');
    startAnimationSequence();
  };

  // If intro has already played, don't render
  if (hasPlayed) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 cursor-pointer"
          onClick={stage >= 3 ? completeIntro : undefined}
        >
          {/* Responsive Background Images */}
          {/* Mobile Background - 600px and smaller */}
          <div 
            className="absolute inset-0 bg-center bg-no-repeat bg-cover sm:hidden"
            style={{
              backgroundImage: 'url(/assets/compass_mobile.png)',
              backgroundSize: 'cover'
            }}
          />
          
          {/* Desktop Background - larger than 600px */}
          <div 
            className="absolute inset-0 bg-center bg-no-repeat bg-contain hidden sm:block"
            style={{
              backgroundImage: 'url(/assets/compass_portrait.png)',
              backgroundSize: 'contain'
            }}
          />
          
          {/* Darker wooden overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-amber-950/80 via-amber-900/70 to-amber-950/90" />
          
          {/* Compass Glow Effect */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.4, scale: 1 }}
            transition={{ 
              duration: 3,
              ease: "easeOut",
              delay: 1
            }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at center, rgba(251, 191, 36, 0.3) 0%, rgba(159, 88, 10, 0.2) 40%, transparent 70%)',
              mixBlendMode: 'overlay'
            }}
          />
          
          {/* Control Buttons */}
          <div className="absolute top-8 right-8 flex space-x-3 z-50">
            {/* Replay Button */}
            <button
              onClick={replayIntro}
              className={`px-6 py-3 bg-blue-900/80 text-blue-100 rounded-lg 
                hover:bg-blue-800/90 transition-all duration-300 opacity-80 hover:opacity-100
                border border-blue-700/50 hover:border-blue-600 shadow-lg
                ${cinzel.className} text-sm font-medium z-100`}
            >
              ↻ Újra
            </button>
            
            {/* Skip Button */}
            <button
              onClick={completeIntro}
              className={`px-6 py-3 bg-amber-900/80 text-amber-100 rounded-lg 
                hover:bg-amber-800/90 transition-all duration-300 opacity-80 hover:opacity-100
                border border-amber-700/50 hover:border-amber-600 shadow-lg
                ${cinzel.className} text-sm font-medium`}
            >
              {stage >= 3 ? 'Folytatás' : 'Kihagyás'}
            </button>
          </div>

          {/* Text Content Area - positioned at bottom */}
          <div className="relative z-10 flex flex-col items-center justify-end h-full w-full max-w-6xl">
            
            {/* Text container - true slide up and stay effect */}
            <motion.div layout className="px-8 text-center pb-16 md:pb-32 flex flex-col items-center justify-end min-h-[16em] space-y-2">
              {stage >= 1 && (
                <motion.div
                  layout
                  key="text1"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, ease: "easeInOut" }}
                  className={`${cinzel.className} text-amber-200 w-full`}
                  style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
                >
                  <p className="text-xl md:text-2xl lg:text-4xl font-semibold leading-relaxed tracking-wide">
                    {storyText.phase1.main}
                  </p>
                  <p className="text-2xl md:text-3xl lg:text-5xl font-bold leading-relaxed tracking-wide text-amber-100 mt-2">
                    {storyText.phase1.subtitle}
                  </p>
                </motion.div>
              )}
              {stage >= 2 && (
                <motion.div
                  layout
                  key="text2"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, ease: "easeInOut" }}
                  className={`${cinzel.className} w-full`}
                  style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
                >
                  <p className="text-xl md:text-2xl lg:text-4xl font-semibold leading-relaxed tracking-wide text-red-300">
                    {storyText.phase2.main}
                  </p>
                </motion.div>
              )}
              {stage >= 3 && (
                <motion.div
                  layout
                  key="text3"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, ease: "easeInOut" }}
                  className={`${cinzel.className} w-full`}
                  style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
                >
                  <p className="text-xl md:text-2xl lg:text-4xl font-semibold leading-relaxed tracking-wide text-amber-200">
                    {storyText.phase3.main}
                  </p>
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.7 }}
                    transition={{ delay: 2, duration: 1 }}
                    className="text-sm md:text-base mt-8 text-amber-300"
                  >
                    {storyText.phase3.action}
                  </motion.p>
                </motion.div>
              )}
            </motion.div>
          </div>
          
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntroAnimation;