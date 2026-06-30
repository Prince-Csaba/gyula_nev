'use client';

import { useState, useEffect, useRef } from 'react';
import { useTranslations } from '../../hooks/useTranslations';
import { ThemeProvider } from '../../contexts/ThemeContext';
import PataraNavbar from '../PataraNavbar';
import PageNavigation from './PageNavigation';

export default function Swing({ data }) {
  const [isSwinging, setIsSwinging] = useState(false);
  const [hasPermission, setHasPermission] = useState('unknown'); // 'granted', 'denied', 'unknown'
  const [hasStarted, setHasStarted] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const fadeIntervalRef = useRef(null);
  const inactivityCheckRef = useRef(null);
  const isSwingingRef = useRef(false);
  const hasStartedRef = useRef(false);
  const isCompleteRef = useRef(false);
  const lastMotionAtRef = useRef(0);
  const totalDuration = 10000; // 10 seconds
  const SWING_START_THRESHOLD = 16;
  const SWING_STOP_THRESHOLD = 11;
  const SWING_INACTIVITY_MS = 350;
  const ACTIVE_VOLUME = 1;
  const IDLE_VOLUME = 0.15;

  const { language, collection } = useTranslations(data);

  const resolveLocalizedText = (value, fallback = '') => {
    if (typeof value === 'string') return value;

    if (value && typeof value === 'object') {
      return value[language] || value.hu || value.en || Object.values(value)[0] || fallback;
    }

    return fallback;
  };

  const title = resolveLocalizedText(data.title, '');
  const text = resolveLocalizedText(data.text, '');
  const instructions = resolveLocalizedText(
    data.instructions,
    'Lendítsd meg a telefonodat, mintha kardot forgatnál!'
  );
  const swingIcon = resolveLocalizedText(data.iconGlyph ?? data.icon ?? '🧹', '🧹');

  // Initialize audio
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.loop = true;
      audioRef.current.preload = 'auto';
      audioRef.current.volume = IDLE_VOLUME;
    }
  }, []);

  useEffect(() => {
    isSwingingRef.current = isSwinging;
  }, [isSwinging]);

  useEffect(() => {
    hasStartedRef.current = hasStarted;
  }, [hasStarted]);

  useEffect(() => {
    isCompleteRef.current = isComplete;
  }, [isComplete]);

  const smoothSetVolume = (targetVolume) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
    }

    const clampedTarget = Math.max(0, Math.min(1, targetVolume));
    fadeIntervalRef.current = setInterval(() => {
      const current = audio.volume;
      const diff = clampedTarget - current;

      if (Math.abs(diff) < 0.03) {
        audio.volume = clampedTarget;
        clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
        return;
      }

      audio.volume = Math.max(0, Math.min(1, current + Math.sign(diff) * 0.04));
    }, 40);
  };

  const ensureAudioPlaying = () => {
    const audio = audioRef.current;
    if (!audio || isCompleteRef.current) return;

    if (audio.paused) {
      audio.play().catch(error => {
        console.error('Audio play error:', error);
      });
    }
  };

  // Request device motion permission (required for iOS 13+)
  const requestMotionPermission = async () => {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      try {
        const permission = await DeviceMotionEvent.requestPermission();
        setHasPermission(permission);
        if (permission === 'granted') {
          ensureAudioPlaying();
          smoothSetVolume(IDLE_VOLUME);
          startMotionDetection();
        }
      } catch (error) {
        console.error('Motion permission error:', error);
        setHasPermission('denied');
      }
    } else {
      ensureAudioPlaying();
      smoothSetVolume(IDLE_VOLUME);
      // Non-iOS or older devices
      setHasPermission('granted');
      startMotionDetection();
    }
  };

  const handleMotion = (event) => {
    if (isCompleteRef.current) return;

    const { accelerationIncludingGravity } = event;
    if (!accelerationIncludingGravity) return;

    const { x, y, z } = accelerationIncludingGravity;
    const totalAcceleration = Math.sqrt(x * x + y * y + z * z);


    const now = Date.now();

    // Hysteresis helps avoid rapid flicker around a single threshold.
    if (totalAcceleration >= SWING_START_THRESHOLD) {
      lastMotionAtRef.current = now;
      if (!isSwingingRef.current) {
        startSwinging();
      }
      return;
    }

    if (totalAcceleration >= SWING_STOP_THRESHOLD) {
      lastMotionAtRef.current = now;
      return;
    }

    if (isSwingingRef.current && now - lastMotionAtRef.current > SWING_INACTIVITY_MS) {
      stopSwinging();
    }
  };

  const startMotionDetection = () => {
    if (window.DeviceMotionEvent) {
      window.addEventListener('devicemotion', handleMotion, true);
    }

    if (inactivityCheckRef.current) {
      clearInterval(inactivityCheckRef.current);
    }

    inactivityCheckRef.current = setInterval(() => {
      if (isSwingingRef.current && Date.now() - lastMotionAtRef.current > SWING_INACTIVITY_MS) {
        stopSwinging();
      }
    }, 120);
  };

  const stopMotionDetection = () => {
    if (window.DeviceMotionEvent) {
      window.removeEventListener('devicemotion', handleMotion, true);
    }

    if (inactivityCheckRef.current) {
      clearInterval(inactivityCheckRef.current);
      inactivityCheckRef.current = null;
    }
  };

  const startSwinging = () => {
    if (isCompleteRef.current) return;

    if (!isSwingingRef.current) {
      isSwingingRef.current = true;
      setIsSwinging(true);
    }

    // Start the 30-second timer on first swing.
    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      setHasStarted(true);
      timerRef.current = setTimeout(() => {
        completeSwing();
      }, totalDuration);
    }

    ensureAudioPlaying();
    smoothSetVolume(ACTIVE_VOLUME);
  };

  const stopSwinging = () => {
    if (!isSwingingRef.current) return;

    isSwingingRef.current = false;
    setIsSwinging(false);

    // Keep audio running and duck the volume while idle.
    smoothSetVolume(IDLE_VOLUME);
  };

  const completeSwing = () => {
    isCompleteRef.current = true;
    setIsComplete(true);
    isSwingingRef.current = false;
    setIsSwinging(false);

    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }

    // Stop audio on completion.
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    // Clear timer.
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // Stop motion detection.
    stopMotionDetection();
  };

  const skipSwing = () => {
    completeSwing();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMotionDetection();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
      }
    };
  }, []);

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
          <div className="p-8 md:p-12">
            
            {/* Audio Element */}
            {(() => {
              const rawSrc = data.audio || data.voice || '';
              const audioSrc = rawSrc
                ? rawSrc.startsWith('/audio/') ? rawSrc : `/audio/${rawSrc}`
                : '/audio/swordfight.mp3';
              return (
                <audio
                  ref={audioRef}
                  preload="auto"
                  playsInline
                >
                  <source src={audioSrc} type="audio/mpeg" />
                  {language === 'hu' ? 'A böngésződ nem támogatja az audiót.' : language === 'de' ? 'Dein Browser unterstützt kein Audio.' : 'Your browser does not support audio.'}
                </audio>
              );
            })()}

            {/* Title */}
            {title && (
              <div className="text-center mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-stone-800 mb-4">
                  {title}
                </h1>
                <div className="w-24 h-1 bg-amber-600 mx-auto rounded-full" />
              </div>
            )}

            {/* Description Text */}
            {text && (
              <div className="text-center mb-8">
                <div className="text-xl md:text-2xl text-stone-700 leading-relaxed max-w-3xl mx-auto">
                  {text.split('\n\n').map((paragraph, index) => (
                    <p key={index} className="mb-4 last:mb-0">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Swing Interface */}
            <div className="text-center">
              
              {/* Permission Request */}
              {hasPermission === 'unknown' && (
                <div className="mb-8">
                  <div className="text-6xl mb-6">{swingIcon}</div>
                  <p className="text-lg text-stone-600 mb-6">
                    {instructions}
                  </p>
                  <button
                    onClick={requestMotionPermission}
                    className="px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold transition-colors text-lg"
                  >
                    {language === 'hu' ? 'Kezdés' : language === 'de' ? 'Starten' : 'Start'}
                  </button>
                  
                  {/* Skip Button */}
                  <button
                    onClick={skipSwing}
                    className="mt-4 px-6 py-2 bg-stone-500 hover:bg-stone-600 text-white rounded-lg font-medium transition-colors text-sm"
                  >
                    {language === 'hu' ? 'Kihagyás' : language === 'de' ? 'Überspringen' : 'Skip'}
                  </button>
                </div>
              )}

              {/* Permission Denied */}
              {hasPermission === 'denied' && (
                <div className="mb-8">
                  <div className="text-6xl mb-6">❌</div>
                  <p className="text-lg text-red-600 mb-4">
                    {language === 'hu' 
                      ? 'A mozgásérzékelés engedélye szükséges ehhez a feladathoz.'
                      : language === 'de'
                        ? 'Für diese Aufgabe ist die Berechtigung für den Bewegungssensor erforderlich.'
                        : 'Motion sensor permission is required for this task.'
                    }
                  </p>
                  <button
                    onClick={requestMotionPermission}
                    className="px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold transition-colors text-lg"
                  >
                    {language === 'hu' ? '🔄 Újrapróbálás' : language === 'de' ? '🔄 Erneut versuchen' : '🔄 Try Again'}
                  </button>
                </div>
              )}

              {/* Active Swing Detection */}
              {hasPermission === 'granted' && !isComplete && (
                <div className="mb-8">
                  <div className={`text-8xl mb-6 transition-transform duration-300 ${
                    isSwinging ? 'animate-spin' : ''
                  }`}>
                    {swingIcon}
                  </div>
                  <p className="text-lg text-stone-600 mb-6">
                    {instructions}
                  </p>
                  
                  {/* Swing Status */}
                  <div className={`p-4 rounded-xl mb-6 ${
                    isSwinging ? 'bg-green-100 border-green-500' : 'bg-stone-100 border-stone-300'
                  } border-2`}>
                    <p className={`font-semibold ${
                      isSwinging ? 'text-green-700' : 'text-stone-600'
                    }`}>
                      {isSwinging 
                        ? (language === 'hu'
                          ? `${swingIcon} Nagyszerű! Folytasd!`
                          : language === 'de'
                            ? `${swingIcon} Sehr gut! Mach weiter!`
                            : `${swingIcon} Great! Keep going!`)
                        : hasStarted 
                          ? (language === 'hu' ? 'Csináld még egy kicsit!' : language === 'de' ? 'Mach noch ein bisschen weiter!' : 'Do it a bit more!')
                          : (language === 'hu' ? 'Várakozás mozgásra...' : language === 'de' ? 'Warte auf Bewegung...' : 'Waiting for motion...')
                      }
                    </p>
                  </div>

                  {/* Encouraging message when started */}
                  {hasStarted && (
                    <p className="text-lg text-amber-600 font-semibold">
                      {language === 'hu' ? '🔥 Szuper! Folytasd a mozgást!' : language === 'de' ? '🔥 Super! Bleib in Bewegung!' : '🔥 Awesome! Keep it up!'}
                    </p>
                  )}

                  {/* Skip Button */}
                  <button
                    onClick={skipSwing}
                    className="mt-4 px-6 py-2 bg-stone-500 hover:bg-stone-600 text-white rounded-lg font-medium transition-colors text-sm"
                  >
                    {language === 'hu' ? '⏭️ Kihagyás' : language === 'de' ? '⏭️ Überspringen' : '⏭️ Skip'}
                  </button>
                </div>
              )}

              {/* Completed */}
              {isComplete && (
                <div className="mb-8">
                  <div className="text-8xl mb-6">🏆</div>
                  <p className="text-2xl font-bold success-feedback-title mb-4">
                    {language === 'hu' ? 'Kitűnő!' : language === 'de' ? 'Ausgezeichnet!' : 'Excellent!'}
                  </p>
                  <p className="text-lg text-stone-600 mb-6">
                    {language === 'hu' 
                      ? 'Sikeresen teljesítetted a kihívást!'
                      : language === 'de'
                        ? 'Du hast die Herausforderung erfolgreich abgeschlossen!'
                        : 'You successfully completed the challenge!'
                    }
                  </p>
                </div>
              )}
            </div>

            {/* Bottom navigation */}
            <div className="text-center">
              <PageNavigation 
                data={data}
                language={language}
                collection={collection}
                showPrevious={true}
                showHome={true}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}