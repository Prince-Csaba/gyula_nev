'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import PageNavigation from './PageNavigation';
import { useTranslations } from '../../hooks/useTranslations';
import DifficultTerrain from './DifficultTerrain';
import PataraNavbar from '../PataraNavbar';
import { ThemeProvider } from '../../contexts/ThemeContext';

const GPS_BOOTSTRAP_STATUS_KEY = 'gpsPermissionBootstrapStatus';
const GPS_AUTO_PROMPT_ATTEMPTED_KEY = 'gpsAutoPromptAttempted';

export default function Gps({ data }) {
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav, ui } = useTranslations(data);

  // Extract content using the helper function
  const title = getText('title');
  const text = getText('text');
  const explanation = getText('explanation');
  const helptext = getText('helptext');
  const successtext = getText('successtext');
  const linktext = getText('linktext');
  const difficultnav = getText('difficultnav');

  // Check if this is a patara story to use specific background
  const isPatara = collection && (collection.includes('patara') || collection === 'patara_oszman' || collection === 'patara_magyar');

  const getLocationPermissionPromptMessage = () => {
    if (language === 'en') {
      return 'To enable location access, please press the button.';
    }

    if (language === 'de') {
      return 'Um den Standortzugriff zu aktivieren, drücke bitte auf die Schaltfläche.';
    }

    return 'A helymeghatározás engedélyezéséhez nyomd meg a gombot.';
  };

  // Basic completion logic
  const [locationCheckCompleted, setLocationCheckCompleted] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Difficult terrain warning state
  const [showDifficultyWarning, setShowDifficultyWarning] = useState(
    data.difficulty === 'terrain'
  );

  // Core compass states
  const [coords, setCoords] = useState({ lat: null, lon: null });
  const [alpha, setAlpha] = useState(0); // Device orientation
  const [targetBearing, setTargetBearing] = useState(0);
  const [distance, setDistance] = useState(null);
  const [orientationPermissionGranted, setOrientationPermissionGranted] = useState(false);
  const [locationPermissionGranted, setLocationPermissionGranted] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [smoothTargetRotation, setSmoothTargetRotation] = useState(0);

  // Debug info for compass
  const [debugInfo, setDebugInfo] = useState({
    permissionStatus: 'unknown',
    eventCount: 0,
    lastUpdate: null
  });

  // Extract target coordinates from Firebase GeoPoint - ALWAYS FROM DATABASE
  let targetLat, targetLng;

  // Check various possible field names for Firebase GeoPoint
  const geoPoint = data.targetposition || data.targetPosition || data['target position'] || data.targetPos;

  if (geoPoint) {
    // Firebase GeoPoint object typically has .latitude and .longitude properties
    targetLat = geoPoint.latitude || geoPoint._latitude || geoPoint.lat;
    targetLng = geoPoint.longitude || geoPoint._longitude || geoPoint.lng || geoPoint.long;
  }

  const allowedRadius = 15; // meters - user needs to get within 15m to complete

  // Calculate bearing from user to target
  const calculateBearing = (userLat, userLng, targetLat, targetLng) => {
    const dLng = (targetLng - userLng) * Math.PI / 180;
    const lat1 = userLat * Math.PI / 180;
    const lat2 = targetLat * Math.PI / 180;

    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

    let bearing = Math.atan2(y, x) * 180 / Math.PI;
    const normalizedBearing = (bearing + 360) % 360;

    return normalizedBearing;
  };

  // Calculate distance between two points using Haversine formula
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  };

  // Smart compass listener - handles both Android and iOS
  const startCompassListener = (callback) => {
    if (!window.DeviceOrientationEvent) {
      console.warn("❌ DeviceOrientation API not available");
      setDebugInfo(prev => ({ ...prev, permissionStatus: 'API_NOT_AVAILABLE' }));
      return;
    }

    console.log('🧭 Starting smart compass listener');

    // Absolute orientation listener (Android/modern browsers)
    let absoluteListener = (e) => {
      if (!e.absolute || e.alpha == null || e.beta == null || e.gamma == null) {
        return;
      }

      // Smart compass calculation that accounts for device tilt
      let compass = -(e.alpha + e.beta * e.gamma / 90);
      compass -= Math.floor(compass / 360) * 360; // Wrap into range [0,360]

      console.log('✅ Absolute compass:', compass.toFixed(1) + '°');

      // Remove webkit listener since we got absolute
      window.removeEventListener("deviceorientation", webkitListener);

      setDebugInfo(prev => ({
        ...prev,
        permissionStatus: 'ABSOLUTE_SUCCESS',
        eventCount: prev.eventCount + 1,
        lastUpdate: new Date().toLocaleTimeString()
      }));

      callback(compass);
    };

    // WebKit compass listener (iOS Safari)
    let webkitListener = (e) => {
      let compass = e.webkitCompassHeading;
      if (compass != null && !isNaN(compass)) {
        console.log('✅ WebKit compass:', compass.toFixed(1) + '°');

        // Remove absolute listener since we got webkit
        window.removeEventListener("deviceorientationabsolute", absoluteListener);

        setDebugInfo(prev => ({
          ...prev,
          permissionStatus: 'WEBKIT_SUCCESS',
          eventCount: prev.eventCount + 1,
          lastUpdate: new Date().toLocaleTimeString()
        }));

        callback(compass);
      }
    };

    function addListeners() {
      console.log('📡 Adding compass listeners');
      window.addEventListener("deviceorientationabsolute", absoluteListener);
      window.addEventListener("deviceorientation", webkitListener);
    }

    // Handle permission request for iOS
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      console.log('📱 Requesting iOS permission...');
      DeviceOrientationEvent.requestPermission()
        .then(response => {
          if (response === "granted") {
            setOrientationPermissionGranted(true);
            addListeners();
          } else {
            console.warn("❌ Permission denied");
            setDebugInfo(prev => ({ ...prev, permissionStatus: 'PERMISSION_DENIED' }));
          }
        })
        .catch(error => {
          console.error('❌ Permission request failed:', error);
          setDebugInfo(prev => ({ ...prev, permissionStatus: 'PERMISSION_ERROR' }));
        });
    } else {
      console.log('🤖 No permission needed, adding listeners');
      setOrientationPermissionGranted(true);
      addListeners();
    }
  };

  // Request device orientation permission
  const requestOrientationPermission = async () => {
    startCompassListener((newAlpha) => {
      setAlpha(newAlpha);

      // Update compass heading display
      setDebugInfo(prev => ({
        ...prev,
        eventCount: prev.eventCount + 1,
        lastUpdate: new Date().toLocaleTimeString()
      }));
    });
  };

  // Request location permission and start live tracking
  const requestLocationPermission = async () => {
    if (!('geolocation' in navigator)) {
      setLocationError('Geolocation not supported');
      return;
    }

    setIsLoadingLocation(true);
    setLocationError(null);

    // Start watching position for live tracking
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setLocationPermissionGranted(true);
        setIsLoadingLocation(false);

        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;

        setCoords({
          lat: userLat.toFixed(6),
          lon: userLng.toFixed(6),
        });

        // Calculate bearing and distance if we have target coordinates
        if (targetLat && targetLng) {
          const bearing = calculateBearing(userLat, userLng, targetLat, targetLng);
          setTargetBearing(bearing);

          const dist = calculateDistance(userLat, userLng, targetLat, targetLng);
          setDistance(Math.round(dist));

          console.log(`📍 Live position update: ${dist}m from target`);

          // Check if within range for completion
          if (dist <= allowedRadius && !locationCheckCompleted && !showSuccessMessage) {
            console.log('🎉 Within target range!');
            setShowSuccessMessage(true);
            // Auto-complete after showing success message
            setTimeout(() => {
              setLocationCheckCompleted(true);
            }, 2000);
          }
        }
      },
      (error) => {
        setIsLoadingLocation(false);
        setLocationError('Location access denied or unavailable');
        console.error('Location error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 5000 // Update more frequently for live tracking
      }
    );

    // Return cleanup function
    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  };

  // Auto-initialize compass and location on component mount (only once)
  useEffect(() => {
    // Auto-request permissions only once
    requestOrientationPermission();

    let cleanup;
    if (targetLat && targetLng) {
      const startTracking = async () => {
        const bootstrapStatus = sessionStorage.getItem(GPS_BOOTSTRAP_STATUS_KEY);
        const autoPromptAttempted = sessionStorage.getItem(GPS_AUTO_PROMPT_ATTEMPTED_KEY) === '1';

        if (navigator.permissions) {
          try {
            const permission = await navigator.permissions.query({ name: 'geolocation' });

            if (permission.state === 'granted' || bootstrapStatus === 'granted') {
              cleanup = await requestLocationPermission();
              return;
            }

            if (!autoPromptAttempted) {
              sessionStorage.setItem(GPS_AUTO_PROMPT_ATTEMPTED_KEY, '1');
              cleanup = await requestLocationPermission();
              return;
            }

            setLocationError(getLocationPermissionPromptMessage());
            return;
          } catch (error) {
            console.error('Permission check failed:', error);
          }
        }

        if (bootstrapStatus === 'granted') {
          cleanup = await requestLocationPermission();
          return;
        }

        if (!autoPromptAttempted) {
          sessionStorage.setItem(GPS_AUTO_PROMPT_ATTEMPTED_KEY, '1');
          cleanup = await requestLocationPermission();
          return;
        }

        setLocationError(getLocationPermissionPromptMessage());
      };
      startTracking();
    }

    // Cleanup function
    return () => {
      if (cleanup && typeof cleanup === 'function') {
        cleanup();
      }
    };
  }, []); // Empty dependency array - run only once

  // Recalculate bearing and distance when location changes
  useEffect(() => {
    if (coords.lat && coords.lon && locationPermissionGranted && targetLat && targetLng) {
      const userLat = parseFloat(coords.lat);
      const userLng = parseFloat(coords.lon);

      const bearing = calculateBearing(userLat, userLng, targetLat, targetLng);
      setTargetBearing(bearing);

      const dist = calculateDistance(userLat, userLng, targetLat, targetLng);
      setDistance(Math.round(dist));

      // Check completion
      if (dist <= allowedRadius) {
        setLocationCheckCompleted(true);
      }
    }
  }, [coords.lat, coords.lon, locationPermissionGranted, targetLat, targetLng]);

  // Smooth rotation animation
  useEffect(() => {
    if (targetBearing === null || alpha === null) return;

    let newTargetRotation = targetBearing - alpha;

    // Normalize to prevent 360° jumps
    newTargetRotation = ((newTargetRotation % 360) + 360) % 360;
    if (newTargetRotation > 180) {
      newTargetRotation -= 360;
    }

    // Use a single animation frame to prevent loops
    const animationId = requestAnimationFrame(() => {
      setSmoothTargetRotation(current => {
        const smoothingFactor = 0.15;
        return lerpAngle(current, newTargetRotation, smoothingFactor);
      });
    });

    return () => cancelAnimationFrame(animationId);
  }, [targetBearing, alpha]);

  // Helper function for smooth angle interpolation
  const normalizeAngleDifference = (angle) => {
    while (angle > 180) angle -= 360;
    while (angle < -180) angle += 360;
    return angle;
  };

  const lerpAngle = (from, to, factor) => {
    const diff = normalizeAngleDifference(to - from);
    return from + diff * factor;
  };

  // Basic completion function
  const skipTask = () => {
    // Navigate directly to next page without completing the GPS task
    const nextPage = getNextPageNumber();
    window.location.href = `/${language}/${collection}/${nextPage}`;
  };

  // Mock arrival function for testing/development
  // const mockArrival = () => {
  //   console.log('🧪 MOCK: Before state changes', { showSuccessMessage, locationCheckCompleted });
  //   setDistance(5); // Set distance to 5 meters (within allowedRadius of 15m)
  //   setLocationCheckCompleted(true); // Skip intermediate state and go directly to completion
  //   console.log('🧪 MOCK: After state changes - should trigger success screen');
  // };

  const getNextPageNumber = () => {
    return (data.order || 1) + 1;
  };

  // Difficulty warning handlers
  const handleProceed = () => {
    setShowDifficultyWarning(false);
  };

  const handleSkipDifficultTerrain = () => {
    const currentPage = data.order || 1;
    const skipAmount = parseInt(difficultnav) || 1;
    const nextPage = currentPage + skipAmount;
    window.location.href = `/${language}/${collection}/${nextPage}`;
  };

  // Show difficulty warning if terrain is difficult
  if (showDifficultyWarning) {
    return (
      <DifficultTerrain
        data={data}
        onProceed={handleProceed}
        onSkip={handleSkipDifficultTerrain}
      />
    );
  }

  // Early success return - show success when quest is completed
  if (locationCheckCompleted) {
    console.log('🎉 SUCCESS STATE TRIGGERED - locationCheckCompleted is true');
    return (
      <>
        {isPatara && (
          <ThemeProvider story="patara">
            <PataraNavbar currentLanguage={language} />
          </ThemeProvider>
        )}
        <div
          className={`${isPatara ? 'min-h-[calc(100vh-64px)]' : 'min-h-screen'} flex items-center justify-center p-8 ${isPatara ? '' : 'bg-pri'}`}
        >
          <div className="max-w-2xl w-full text-center">
            <div className="success-feedback rounded-lg border p-6">
              <h1 className="text-2xl md:text-3xl font-semibold success-feedback-title mb-3">
                {language === 'en'
                  ? 'Are we there yet?'
                  : language === 'de'
                    ? 'Sind wir schon da?'
                    : 'Ott vagyunk már?'}
              </h1>
              <p className="text-base md:text-lg success-feedback-title mb-6">
                {successtext || ui.arrivedAtTarget}
              </p>
              <Link
                href={`/${language}/${collection}/${getNextPageNumber()}`}
                className="inline-flex items-center px-7 py-3 bg-stone-700 text-white rounded-lg hover:bg-stone-800 transition-all duration-200 font-semibold"
              >
                {linktext || nav.next || (language === 'en' ? 'Continue' : language === 'de' ? 'Weiter' : 'Tovább')}
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Show success message when user gets within range
  if (showSuccessMessage && !locationCheckCompleted) {
    return (
      <>
        {isPatara && (
          <ThemeProvider story="patara">
            <PataraNavbar currentLanguage={language} />
          </ThemeProvider>
        )}
        <div className={`${isPatara ? 'min-h-[calc(100vh-64px)]' : 'min-h-screen'} flex items-center justify-center p-8 ${isPatara ? '' : 'bg-pri'}`}>
          <div className="max-w-2xl w-full text-center">
            <div className="success-feedback rounded-lg border p-6">
              <h2 className="text-2xl font-semibold success-feedback-title mb-3">
                {language === 'en'
                  ? 'You are at the target'
                  : language === 'de'
                    ? 'Du bist am Ziel angekommen'
                    : 'Megérkeztél a célponthoz'}
              </h2>
              <p className="text-base md:text-lg success-feedback-title mb-2">
                {ui.arrivedSuccessfully}
              </p>
              <p className="text-sm success-feedback-title mb-6">
                {distance ? `${distance}m` : ''}
              </p>
              <button
                onClick={() => setLocationCheckCompleted(true)}
                className="inline-flex items-center px-7 py-3 bg-stone-700 text-white rounded-lg hover:bg-stone-800 transition-all duration-200 font-semibold"
              >
                {linktext || nav.next || (language === 'en' ? 'Continue' : language === 'de' ? 'Weiter' : 'Tovább')}
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Patara Navbar - only show for patara stories */}
      {isPatara && (
        <ThemeProvider story="patara">
          <PataraNavbar currentLanguage={language} />
        </ThemeProvider>
      )}

      <div
        className={`${isPatara ? 'min-h-[calc(100vh-64px)]' : 'min-h-screen'} relative flex flex-col w-full p-4 ${isPatara ? '' : 'bg-pri'}`}
      >
        <div className="max-w-6xl mx-auto w-full">
          {/* Gothic background element */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-gray-800 rounded-full opacity-10 -z-10"></div>

          {/* Title */}
          <h1 className="h1 text-sec">
            {title || 'GPS Feladat'}
          </h1>

          {/* Layered Content Indicator */}
          {data.layered && (
            <div className="bg-blue-100 border border-blue-300 rounded-lg p-3 mb-6">
              <div className="text-blue-800 text-sm font-medium">
                🎯 Layered Content Detected: {data.layered}
              </div>
            </div>
          )}

          {/* Description from database */}
          {text && (
            <div className="text-sec p-6 mb-8 relative z-10">
              <p className="text-[1.2rem] md:text-[1.35rem] leading-relaxed font-semibold text-center">
                {text}
              </p>
            </div>
          )}

          <div className="text-center mb-6 relative z-10">
            <p className="inline-block rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-800">
              {ui.compassCalibrationHint}
            </p>
          </div>

          {/* Target coordinates display */}
          {/*       {targetLat && targetLng ? (
        <div className="text-center mb-6 relative z-10">
          <div className="bg-gray-100 rounded-lg p-4 inline-block">
            <div className="text-sm text-gray-600 mb-1">{t.targetCoordinates}</div>
            <div className="font-mono text-lg font-bold text-gray-800">
              {targetLat.toFixed(6)}, {targetLng.toFixed(6)}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center p-8 bg-red-100 border border-red-300 rounded-xl mb-6">
          <div className="text-red-800 font-bold mb-2">⚠️ Hiányzó koordináták</div>
          <div className="text-sm text-red-600">
            Nem találhatók célpont koordináták az adatbázisban.
          </div>
        </div>
      )} */}

          {/* Working Compass */}
          <div className="relative z-10 mb-8">
            {locationPermissionGranted && targetLat && targetLng ? (
              <div className="flex flex-col items-center">
                {/* Distance Display */}
                <div className="text-center mb-6 space-y-2 text-sm">
                  <div className="rounded-lg border border-amber-300 bg-amber-100 p-3 inline-block text-stone-800 shadow-sm">
                    <div className="mb-1 font-medium">{ui.distanceToTarget?.replace('📏 ', '') || 'Távolság a célpontig'}</div>
                    <div className="text-2xl font-bold text-stone-900">
                      {distance ? `${distance}m` : 'Számítás...'}
                    </div>
                  </div>
                </div>

                {/* Compass Circle */}
                <div className="relative">
                  {/* Outer compass ring with cardinal directions */}
                  <div className="relative w-80 h-80 rounded-full border-4 border-gray-300 bg-[#F6F1E7] shadow-lg">
                    {/* Cardinal direction markers */}
                    <div className="absolute inset-0">
                      {/* North */}
                      <div className="absolute top-2 left-1/2 transform -translate-x-1/2 text-red-600 font-bold text-lg">N</div>
                      {/* East */}
                      <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-600 font-bold">E</div>
                      {/* South */}
                      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-gray-600 font-bold">S</div>
                      {/* West */}
                      <div className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-600 font-bold">W</div>
                    </div>

                    {/* Center circle */}
                    <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-gray-800 rounded-full transform -translate-x-1/2 -translate-y-1/2 z-20"></div>

                    {/* Target Direction Dot - points to target */}
                    <div
                      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 ease-out z-10"
                      style={{
                        transform: `translate(-50%, -50%) rotate(${smoothTargetRotation}deg)`,
                      }}
                    >
                      {/* Red dot pointing to target direction */}
                      <div className="relative">
                        {/* Dot positioned at the edge of compass circle */}
                        <div
                          className="absolute w-4 h-4 bg-red-600 rounded-full shadow-lg border-2 border-white"
                          style={{
                            top: '-150px', // Position at the top edge of the compass circle
                            left: '50%',
                            transform: 'translateX(-50%)'
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {/* Compass status (debug) */}
                  {/*
              <div className="text-center mt-4 text-sm text-gray-600">
                <div>🧭 Compass: {
                  debugInfo.permissionStatus === 'ABSOLUTE_SUCCESS' ? '✅ Active (Absolute)' :
                  debugInfo.permissionStatus === 'WEBKIT_SUCCESS' ? '✅ Active (WebKit)' :
                  debugInfo.permissionStatus === 'PERMISSION_DENIED' ? '❌ Permission Denied' :
                  debugInfo.permissionStatus === 'API_NOT_AVAILABLE' ? '❌ Not Available' :
                  '🔄 Initializing...'
                }</div>
                {debugInfo.lastUpdate && (
                  <div className="text-xs text-gray-500 mt-1">
                    Last update: {debugInfo.lastUpdate} | Events: {debugInfo.eventCount}
                  </div>
                )}
              </div>
              */}
                </div>
              </div>
            ) : (
              <div className="text-center p-12 bg-[#F6F1E7] border-2 border-gray-300 rounded-xl">
                <div className="text-6xl mb-4">🧭</div>
                <div className="text-xl font-bold text-gray-700 mb-2">Engedélyek szükségesek</div>

                {/* Permission buttons */}
                <div className="space-y-3 mt-6">
                  {!orientationPermissionGranted && (
                    <button
                      onClick={requestOrientationPermission}
                      className="inline-flex items-center px-6 py-3 bg-gray-800 text-white rounded-xl hover:opacity-80 transition-all duration-200 font-semibold"
                    >
                      Iránytű engedélyezése
                    </button>
                  )}

                  {!locationPermissionGranted && (
                    <button
                      onClick={requestLocationPermission}
                      disabled={isLoadingLocation}
                      className="inline-flex items-center px-6 py-3 bg-gray-700 text-white rounded-xl hover:opacity-80 disabled:opacity-50 transition-all duration-200 font-semibold ml-3"
                    >
                      {isLoadingLocation ? '🔄 Betöltés...' : 'Helyzet engedélyezése'}
                    </button>
                  )}
                </div>

                {locationError && (
                  <div className="text-red-600 text-sm mt-3">⚠️ {locationError}</div>
                )}
              </div>
            )}
          </div>

          <div className="text-center text-sec opacity-70 mt-6 relative z-10">
            <p className="text-sm">
              {helptext || data.helptext || ui.followCompassArrow}
            </p>
          </div>

          {/* Skip task button */}
          <div className="text-center mt-6 relative z-10">
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <button
                onClick={skipTask}
                className="inline-flex items-center px-6 py-3 bg-gray-500 text-white rounded-xl hover:opacity-80 transition-all duration-200"
              >
                {nav.skipTask || '⏭️ Feladat átugrása'}
              </button>

              {/* Mock arrival button for testing */}
              {/*
          <button
            onClick={mockArrival}
            className="inline-flex items-center px-6 py-3 bg-purple-600 text-white rounded-xl hover:opacity-80 transition-all duration-200"
          >
            🧪 Mock Arrival (Dev)
          </button>
          */}
            </div>
          </div>

          {/* Explanation from database - placed after skip button */}
          {/*
      {(explanation || ui.enableLocationSharing) && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6 mb-6 relative z-10">
          <div className="text-blue-800 text-sm leading-relaxed text-center">
            ℹ️ {explanation && explanation !== "a telefondon engedélyezned kell a helyadatok megosztását ehhez a feladathoz" ? explanation : ui.enableLocationSharing}
          </div>
        </div>
      )}
      */}

          {/* Help text */}


          {/* Page Navigation */}
          <div className="mt-8">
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
    </>
  );
}