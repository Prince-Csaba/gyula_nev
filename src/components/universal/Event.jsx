'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useTranslations } from '../../hooks/useTranslations';
import { ThemeProvider } from '../../contexts/ThemeContext';
import PataraNavbar from '../PataraNavbar';

export default function Event({ data }) {
  const [stage, setStage] = useState(0); // 0: initial, 1: buildup, 2: event, 3: transition, 4: advance
  const [isComplete, setIsComplete] = useState(false);
  const timersRef = useRef([]);
  const router = useRouter();

  // Get all translation and language logic from custom hook
  const { language, collection, getText } = useTranslations(data);

  // Extract content using the helper function and handle nested phases
  const title = getText('title');
  const buildupText = data.phases?.buildup?.[language] || data.phases?.buildup || '';
  const eventText = data.phases?.event?.[language] || data.phases?.event || '';
  const transitionText = data.phases?.transition?.[language] || data.phases?.transition || '';

  // Timing configuration with defaults
  const timing = {
    buildup: data.timing?.buildup || 9000,
    event: data.timing?.event || 7000,
    transition: data.timing?.transition || 7000,
  };

  // Clear all existing timers
  const clearAllTimers = () => {
    timersRef.current.forEach(timer => clearTimeout(timer));
    timersRef.current = [];
  };

  // Start event sequence
  const startEventSequence = () => {
    clearAllTimers();
    
    const timer1 = setTimeout(() => setStage(1), 500);        // Start buildup after 0.5s
    const timer2 = setTimeout(() => setStage(2), timing.buildup + 500); // Start event
    const timer3 = setTimeout(() => setStage(3), timing.buildup + timing.event + 500); // Start transition
    
    // Auto-advance if configured
    if (data.autoAdvance) {
      const timer4 = setTimeout(() => {
        setStage(4);
        const nextSlide = data.nextSlide || data.order + 1;
        router.push(`/${language}/${collection}/${nextSlide}`);
      }, timing.buildup + timing.event + timing.transition + 500);
      
      timersRef.current = [timer1, timer2, timer3, timer4];
    } else {
      timersRef.current = [timer1, timer2, timer3];
    }
  };

  useEffect(() => {
    startEventSequence();
    return () => clearAllTimers();
  }, []);

  // Manual advance (skip to next slide)
  const handleSkip = () => {
    clearAllTimers();
    const nextSlide = data.nextSlide || data.order + 1;
    router.push(`/${language}/${collection}/${nextSlide}`);
  };

  // Check if this is a patara story to use specific background
  const isPatara = collection && (collection.includes('patara') || collection === 'patara_oszman' || collection === 'patara_magyar');
  
  return (
    <>
      {/* Patara Navbar - only show for patara stories */}
      {isPatara && (
        <ThemeProvider story="patara">
          <PataraNavbar currentLanguage={language} />
        </ThemeProvider>
      )}
      
      <div 
        className={`${isPatara ? 'min-h-[calc(100vh-64px)]' : 'min-h-screen'} flex items-center justify-center p-4 ${isPatara ? '' : 'bg-pri'}`}
      >
        <div className="max-w-4xl w-full">
          <div className="p-8 md:p-12 relative">
            
            {/* Skip button */}
            <button
              onClick={handleSkip}
              className="absolute top-4 right-4 px-3 py-1 text-sm bg-stone-200 hover:bg-stone-300 rounded-md transition-colors"
            >
              Tovább →
            </button>

            {/* Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-stone-800 mb-4">
                {title}
              </h1>
            </div>

            {/* Event Scene */}
            <div className="min-h-[400px] flex items-center justify-center">
              <AnimatePresence mode="wait">
                
                {/* Stage 1: Buildup */}
                {stage >= 1 && stage < 2 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    transition={{ duration: 0.8 }}
                    className="text-center"
                  >
                    <div className="text-xl md:text-2xl text-stone-600 mb-6 italic max-w-2xl">
                      {buildupText}
                    </div>
                  </motion.div>
                )}

                {/* Stage 2: Main Event */}
                {stage >= 2 && stage < 3 && (
                  <motion.div
                    initial={{ opacity: 0, x: -100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 100 }}
                    transition={{ duration: 0.6 }}
                    className="text-center"
                  >
                    <div className="text-2xl md:text-3xl font-bold text-red-600 mb-4 max-w-2xl">
                      {eventText}
                    </div>
                  </motion.div>
                )}

                {/* Stage 3: Transition */}
                {stage >= 3 && (
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-center"
                  >
                    <div className="text-xl md:text-2xl text-stone-700 mb-6 max-w-2xl">
                      {transitionText}
                    </div>
                    {!data.autoAdvance && (
                      <button
                        onClick={handleSkip}
                        className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold transition-colors"
                      >
                        Folytatás →
                      </button>
                    )}
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

            {/* Progress indicator */}
            <div className="flex justify-center mt-8 space-x-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    stage >= i ? 'bg-amber-600' : 'bg-stone-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}