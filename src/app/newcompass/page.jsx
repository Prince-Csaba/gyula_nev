'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import StoryBox from '../../components/subcomps/StoryBox';

export default function NewCompass({ data = {} }) {
  // Core compass states - using proven logic from /compass page
  const [coords, setCoords] = useState({ lat: null, lon: null });
  const [alpha, setAlpha] = useState(33); // Device orientation (CHANGED: 33 for debugging stuck values) 
  const [targetBearing, setTargetBearing] = useState(0);
  const [distance, setDistance] = useState(null);
  const [orientationPermissionGranted, setOrientationPermissionGranted] = useState(false);
  const [locationPermissionGranted, setLocationPermissionGranted] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [smoothTargetRotation, setSmoothTargetRotation] = useState(0); // Smooth animation
  
  // Debug states for visible debugging
  const [debugInfo, setDebugInfo] = useState({
    rawAlpha: null,
    rawBeta: null,
    rawGamma: null,
    absolute: null,
    eventCount: 0,
    lastUpdate: null,
    isIOS: false,
    permissionStatus: 'unknown'
  });

  // Smart compass state - handles calibration automatically
  const [smartCompassActive, setSmartCompassActive] = useState(false);

  // Alternative sensor states
  const [magnetometerData, setMagnetometerData] = useState({
    x: null,
    y: null,
    z: null,
    heading: null,
    available: false,
    permission: 'unknown'
  });

  const [accelerometerData, setAccelerometerData] = useState({
    x: null,
    y: null,
    z: null,
    available: false,
    permission: 'unknown'
  });

  const [gyroscopeData, setGyroscopeData] = useState({
    x: null,
    y: null,
    z: null,
    available: false,
    permission: 'unknown'
  });
  
  // Original GPS states for compatibility
  const [locationStatus, setLocationStatus] = useState('waiting');
  const [locationCheckCompleted, setLocationCheckCompleted] = useState(false);
  const [showSkipOption, setShowSkipOption] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Target coordinates - Budapest coordinates as specified
  const targetLat = 47.531143299208;
  const targetLng = 19.038413368789758;
  const allowedRadius = 10; // meters - precise radius for quest completion
  
  // Also extract from Firebase GeoPoint if data is provided
  const firebaseTargetLat = data?.targetposition?.latitude || data?.targetPosition?.latitude || data?.targetPosition?._lat;
  const firebaseTargetLng = data?.targetposition?.longitude || data?.targetPosition?.longitude || data?.targetPosition?._long;

  // Calculate bearing from user to target - PROVEN LOGIC from /compass with enhanced debugging
  const calculateBearing = (userLat, userLng, targetLat, targetLng) => {
    const dLng = (targetLng - userLng) * Math.PI / 180;
    const lat1 = userLat * Math.PI / 180;
    const lat2 = targetLat * Math.PI / 180;
    
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    
    let bearing = Math.atan2(y, x) * 180 / Math.PI;
    const normalizedBearing = (bearing + 360) % 360;
    
    // Enhanced debug logging for bearing calculation
    console.log('🧭 BEARING CALCULATION DETAILS:', {
      user: `${userLat.toFixed(6)}, ${userLng.toFixed(6)}`,
      target: `${targetLat.toFixed(6)}, ${targetLng.toFixed(6)}`,
      deltaLng: (dLng * 180 / Math.PI).toFixed(4) + '°',
      rawBearing: bearing.toFixed(2) + '°',
      finalBearing: normalizedBearing.toFixed(2) + '°',
      mathComponents: {
        y: y.toFixed(6),
        x: x.toFixed(6),
        atan2Result: (Math.atan2(y, x) * 180 / Math.PI).toFixed(2) + '°'
      }
    });
    
    return normalizedBearing;
  };

  // Calculate distance between two points using Haversine formula - PROVEN LOGIC
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // Distance in meters
  };

  // SOLUTION: Smart compass listener that handles both absolute and webkit compass
  const startCompassListener = (callback) => {
    if (!window.DeviceOrientationEvent) {
      console.warn("❌ DeviceOrientation API not available");
      setDebugInfo(prev => ({
        ...prev,
        permissionStatus: 'API_NOT_AVAILABLE'
      }));
      return;
    }

    console.log('🧭 STARTING SMART COMPASS LISTENER');

    // Absolute orientation listener (Android/modern browsers)
    let absoluteListener = (e) => {
      console.log('📡 Absolute orientation event:', {
        alpha: e.alpha,
        beta: e.beta,
        gamma: e.gamma,
        absolute: e.absolute
      });

      if (!e.absolute || e.alpha == null || e.beta == null || e.gamma == null) {
        console.log('⚠️ Skipping absolute event - incomplete data');
        return;
      }

      // Smart compass calculation that accounts for device tilt
      let compass = -(e.alpha + e.beta * e.gamma / 90);
      compass -= Math.floor(compass / 360) * 360; // Wrap into range [0,360]
      
      console.log('✅ ABSOLUTE COMPASS SUCCESS:', {
        rawAlpha: e.alpha,
        calculatedCompass: compass,
        method: 'absolute orientation'
      });

      // Remove the webkit listener since we got absolute
      window.removeEventListener("deviceorientation", webkitListener);
      
      setDebugInfo(prev => ({
        ...prev,
        permissionStatus: 'ABSOLUTE_SUCCESS',
        absolute: true
      }));

      callback(compass);
    };

    // WebKit compass listener (iOS Safari)
    let webkitListener = (e) => {
      console.log('🍎 WebKit orientation event:', {
        webkitCompassHeading: e.webkitCompassHeading,
        alpha: e.alpha
      });

      let compass = e.webkitCompassHeading;
      if (compass != null && !isNaN(compass)) {
        console.log('✅ WEBKIT COMPASS SUCCESS:', {
          webkitCompassHeading: compass,
          method: 'webkit compass'
        });

        // Remove the absolute listener since we got webkit
        window.removeEventListener("deviceorientationabsolute", absoluteListener);
        
        setDebugInfo(prev => ({
          ...prev,
          permissionStatus: 'WEBKIT_SUCCESS',
          absolute: false
        }));

        callback(compass);
      }
    };

    function addListeners() {
      console.log('📡 Adding both absolute and webkit listeners');
      // Add both listeners, whichever succeeds first will remove the other
      window.addEventListener("deviceorientationabsolute", absoluteListener);
      window.addEventListener("deviceorientation", webkitListener);
    }

    // Handle permission request for iOS
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      console.log('� Requesting iOS permission...');
      DeviceOrientationEvent.requestPermission()
        .then(response => {
          console.log('� iOS permission response:', response);
          if (response === "granted") {
            setOrientationPermissionGranted(true);
            addListeners();
          } else {
            console.warn("❌ Permission for DeviceOrientationEvent not granted");
            setDebugInfo(prev => ({
              ...prev,
              permissionStatus: 'PERMISSION_DENIED'
            }));
          }
        })
        .catch(error => {
          console.error('❌ Permission request failed:', error);
          setDebugInfo(prev => ({
            ...prev,
            permissionStatus: 'PERMISSION_ERROR'
          }));
        });
    } else {
      console.log('🤖 No permission needed, adding listeners directly');
      setOrientationPermissionGranted(true);
      addListeners();
    }
  };

  // Request device orientation permission - UPDATED to use smart compass
  const requestOrientationPermission = async () => {
    console.log('🔐 REQUESTING SMART COMPASS PERMISSION');
    
    // Check for HTTPS requirement
    if (!window.isSecureContext && window.location.protocol !== 'https:') {
      console.error('🚫 HTTPS REQUIRED: DeviceOrientationEvent requires secure context (HTTPS)');
      setDebugInfo(prev => ({
        ...prev,
        permissionStatus: 'HTTPS_REQUIRED'
      }));
      return;
    }

    // Start the smart compass listener
    startCompassListener((compassHeading) => {
      console.log('🧭 SMART COMPASS UPDATE:', {
        compassHeading: compassHeading,
        timestamp: new Date().toLocaleTimeString()
      });
      
      // Mark smart compass as active
      setSmartCompassActive(true);
      
      // Update debug info
      setDebugInfo(prev => ({
        ...prev,
        rawAlpha: compassHeading,
        eventCount: prev.eventCount + 1,
        lastUpdate: new Date().toLocaleTimeString()
      }));

      // Set the alpha directly from the smart compass (already earth-relative!)
      setAlpha(compassHeading);
    });
  };

  // Request serious sensor permissions (Generic Sensor API)
  const requestSeriousSensorPermissions = async () => {
    console.log('🔬 REQUESTING SERIOUS SENSOR PERMISSIONS...');
    
    try {
      // Request permissions for Generic Sensor API
      if ('permissions' in navigator) {
        const permissions = ['accelerometer', 'gyroscope', 'magnetometer'];
        
        for (const perm of permissions) {
          try {
            const result = await navigator.permissions.query({ name: perm });
            console.log(`🔐 ${perm} permission:`, result.state);
            
            if (perm === 'magnetometer') {
              setMagnetometerData(prev => ({ ...prev, permission: result.state }));
            } else if (perm === 'accelerometer') {
              setAccelerometerData(prev => ({ ...prev, permission: result.state }));
            } else if (perm === 'gyroscope') {
              setGyroscopeData(prev => ({ ...prev, permission: result.state }));
            }
          } catch (error) {
            console.log(`❌ ${perm} permission not supported:`, error.message);
          }
        }
      }

      // Try to initialize magnetometer
      if ('Magnetometer' in window) {
        console.log('🧲 Magnetometer API available, requesting access...');
        try {
          const sensor = new Magnetometer({ frequency: 60 });
          
          sensor.addEventListener('reading', () => {
            const heading = Math.atan2(sensor.y, sensor.x) * 180 / Math.PI;
            const normalizedHeading = (heading + 360) % 360;
            
            setMagnetometerData(prev => ({
              ...prev,
              x: sensor.x,
              y: sensor.y,
              z: sensor.z,
              heading: normalizedHeading,
              available: true
            }));
            
            console.log('🧲 Magnetometer reading:', {
              x: sensor.x,
              y: sensor.y,
              z: sensor.z,
              heading: normalizedHeading
            });
          });
          
          sensor.addEventListener('error', event => {
            console.error('🧲 Magnetometer error:', event.error);
            setMagnetometerData(prev => ({ ...prev, available: false }));
          });
          
          sensor.start();
          
        } catch (error) {
          console.error('🧲 Magnetometer initialization failed:', error);
          setMagnetometerData(prev => ({ ...prev, available: false }));
        }
      } else {
        console.log('❌ Magnetometer API not available');
      }

      // Try to initialize accelerometer
      if ('Accelerometer' in window) {
        console.log('📐 Accelerometer API available, requesting access...');
        try {
          const sensor = new Accelerometer({ frequency: 60 });
          
          sensor.addEventListener('reading', () => {
            setAccelerometerData(prev => ({
              ...prev,
              x: sensor.x,
              y: sensor.y,
              z: sensor.z,
              available: true
            }));
          });
          
          sensor.addEventListener('error', event => {
            console.error('📐 Accelerometer error:', event.error);
            setAccelerometerData(prev => ({ ...prev, available: false }));
          });
          
          sensor.start();
          
        } catch (error) {
          console.error('📐 Accelerometer initialization failed:', error);
          setAccelerometerData(prev => ({ ...prev, available: false }));
        }
      } else {
        console.log('❌ Accelerometer API not available');
      }

      // Try to initialize gyroscope
      if ('Gyroscope' in window) {
        console.log('🌀 Gyroscope API available, requesting access...');
        try {
          const sensor = new Gyroscope({ frequency: 60 });
          
          sensor.addEventListener('reading', () => {
            setGyroscopeData(prev => ({
              ...prev,
              x: sensor.x,
              y: sensor.y,
              z: sensor.z,
              available: true
            }));
          });
          
          sensor.addEventListener('error', event => {
            console.error('🌀 Gyroscope error:', event.error);
            setGyroscopeData(prev => ({ ...prev, available: false }));
          });
          
          sensor.start();
          
        } catch (error) {
          console.error('🌀 Gyroscope initialization failed:', error);
          setGyroscopeData(prev => ({ ...prev, available: false }));
        }
      } else {
        console.log('❌ Gyroscope API not available');
      }

    } catch (error) {
      console.error('🚫 Serious sensor permission request failed:', error);
    }
  };

  // Request location permission and start watching position - PROVEN LOGIC
  const requestLocationPermission = async () => {
    if (!('geolocation' in navigator)) {
      setLocationError('Geolocation not supported');
      return;
    }

    setIsLoadingLocation(true);
    setLocationError(null);

    // Request location with high accuracy settings
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationPermissionGranted(true);
        setIsLoadingLocation(false);
        
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        
        setCoords({
          lat: userLat.toFixed(6),
          lon: userLng.toFixed(6),
        });

        // Calculate bearing to target
        const bearing = calculateBearing(userLat, userLng, targetLat, targetLng);
        setTargetBearing(bearing);

        // Calculate distance to target
        const dist = calculateDistance(userLat, userLng, targetLat, targetLng);
        setDistance(Math.round(dist));

        // Check if user reached the target
        if (dist <= allowedRadius) {
          setLocationStatus('success');
          setLocationCheckCompleted(true);
        } else {
          setLocationStatus('navigating');
        }

        // Start continuous watching
        startLocationWatching();
      },
      (error) => {
        setIsLoadingLocation(false);
        console.error('Geolocation error:', error);
        
        let errorMessage = '';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Helymeghatározás letiltva. Kérlek engedélyezd a böngésző beállításaiban!';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'A helymeghatározás nem elérhető. Próbálj meg kimenni a szabadba.';
            break;
          case error.TIMEOUT:
            errorMessage = 'A helymeghatározás túllépte az időkorlátot. Próbáld meg újra.';
            break;
          default:
            errorMessage = 'Ismeretlen hiba történt a helymeghatározás során';
            break;
        }
        setLocationError(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 2000
      }
    );
  };

  // Start continuous location watching - PROVEN LOGIC with enhanced bearing recalibration
  const startLocationWatching = () => {
    if (!('geolocation' in navigator)) return;

    console.log('🔄 Starting continuous location watching for compass recalibration');

    navigator.geolocation.watchPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        const timestamp = new Date().toLocaleTimeString();
        
        console.log(`🧭 COMPASS RECALIBRATION [${timestamp}]:`, {
          userLocation: `${userLat.toFixed(6)}, ${userLng.toFixed(6)}`,
          targetLocation: `${targetLat?.toFixed(6)}, ${targetLng?.toFixed(6)}`,
          accuracy: `${position.coords.accuracy}m`
        });
        
        setCoords({
          lat: userLat.toFixed(6),
          lon: userLng.toFixed(6),
        });

        // CRITICAL: Recalculate bearing to target every GPS update (every 3 seconds)
        if (targetLat && targetLng) {
          const bearing = calculateBearing(userLat, userLng, targetLat, targetLng);
          console.log(`🎯 BEARING RECALCULATED [${timestamp}]:`, {
            previousBearing: targetBearing.toFixed(1) + '°',
            newBearing: bearing.toFixed(1) + '°',
            bearingChange: Math.abs(bearing - targetBearing).toFixed(1) + '°'
          });
          setTargetBearing(bearing);
        }

        // Calculate distance to target
        const dist = calculateDistance(userLat, userLng, targetLat, targetLng);
        setDistance(Math.round(dist));

        console.log(`📏 DISTANCE UPDATE [${timestamp}]: ${Math.round(dist)}m`);

        // Check if user reached the target
        if (dist <= allowedRadius) {
          console.log(`🎉 SUCCESS [${timestamp}]: User within ${allowedRadius}m radius!`);
          setLocationStatus('success');
          setLocationCheckCompleted(true);
        }
      },
      (error) => {
        console.error('Location watching error:', error);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,   // Reduced to 1 second for more frequent updates
        timeout: 10000
      }
    );
  };

  // Auto-request orientation permission on component mount - PROVEN LOGIC
  useEffect(() => {
    requestOrientationPermission();
  }, []);

  // Recalculate bearing and distance when location changes - PROVEN LOGIC
  useEffect(() => {
    if (coords.lat && coords.lon && locationPermissionGranted && targetLat && targetLng) {
      const userLat = parseFloat(coords.lat);
      const userLng = parseFloat(coords.lon);
      
      const bearing = calculateBearing(userLat, userLng, targetLat, targetLng);
      setTargetBearing(bearing);

      const dist = calculateDistance(userLat, userLng, targetLat, targetLng);
      setDistance(Math.round(dist));
    }
  }, [coords, locationPermissionGranted, targetLat, targetLng]);

  // Smart compass listener effect - REPLACED old complex orientation handling
  useEffect(() => {
    if (orientationPermissionGranted) {
      console.log('✅ Orientation permission granted - smart compass should be active');
    }
  }, [orientationPermissionGranted]);

  // Force compass recalibration every 3 seconds - ENHANCED RELIABILITY
  useEffect(() => {
    if (!locationPermissionGranted || !targetLat || !targetLng || !coords.lat || !coords.lon) return;

    const recalibrationInterval = setInterval(() => {
      const userLat = parseFloat(coords.lat);
      const userLng = parseFloat(coords.lon);
      
      console.log('🔄 FORCED COMPASS RECALIBRATION (3s interval)');
      
      const bearing = calculateBearing(userLat, userLng, targetLat, targetLng);
      const currentBearing = targetBearing;
      
      if (Math.abs(bearing - currentBearing) > 0.1) { // Only update if there's a meaningful change
        console.log(`📍 BEARING CORRECTION: ${currentBearing.toFixed(1)}° → ${bearing.toFixed(1)}°`);
        setTargetBearing(bearing);
      }
      
    }, 3000); // Every 3 seconds

    return () => clearInterval(recalibrationInterval);
  }, [locationPermissionGranted, targetLat, targetLng, coords.lat, coords.lon, targetBearing]);

  // Smooth rotation animation with proper cross-platform calibration
  useEffect(() => {
    // FIXED: Proper rotation calculation for both Android and iOS
    // The target arrow should point to the target regardless of device orientation
    let newTargetRotation = targetBearing - alpha;
    
    // Normalize to prevent 360° jumps
    newTargetRotation = ((newTargetRotation % 360) + 360) % 360;
    if (newTargetRotation > 180) {
      newTargetRotation -= 360;
    }
    
    console.log('🔄 ROTATION CALCULATION:', {
      deviceAlpha: alpha.toFixed(1) + '°',
      targetBearing: targetBearing.toFixed(1) + '°', 
      calculatedRotation: newTargetRotation.toFixed(1) + '°',
      userAgent: navigator.userAgent.includes('iPhone') ? 'iOS' : 'Android'
    });
    
    // If this is the first calculation, set immediately
    if (smoothTargetRotation === 0 && newTargetRotation !== 0) {
      setSmoothTargetRotation(newTargetRotation);
      return;
    }

    // Use animation frame for smooth interpolation
    const animateRotation = () => {
      setSmoothTargetRotation(current => {
        const smoothingFactor = 0.15;
        return lerpAngle(current, newTargetRotation, smoothingFactor);
      });
    };

    const animationId = requestAnimationFrame(animateRotation);
    return () => cancelAnimationFrame(animationId);
  }, [targetBearing, alpha]);

  // Function to normalize angle difference to avoid 360/0 jumps - PROVEN LOGIC
  const normalizeAngleDifference = (angle) => {
    while (angle > 180) angle -= 360;
    while (angle < -180) angle += 360;
    return angle;
  };

  // Function to smoothly interpolate between angles - PROVEN LOGIC
  const lerpAngle = (from, to, factor) => {
    const diff = normalizeAngleDifference(to - from);
    return from + diff * factor;
  };

  // Auto-initialize compass when component loads
  useEffect(() => {
    // Auto-request both compass and location permissions
    requestOrientationPermission();
    if (targetLat && targetLng) {
      requestLocationPermission();
    }
  }, [data?.targetposition, targetLat, targetLng]);

  // Original GPS compatibility functions
  const checkLocation = () => {
    requestLocationPermission();
  };

  const skipLocationCheck = () => {
    setLocationCheckCompleted(true);
  };

  const getStatusIcon = () => {
    switch (locationStatus) {
      case 'success':
        return '✅';
      case 'failed':
        return '❌';
      case 'error':
        return '⚠️';
      case 'checking':
        return '🔄';
      default:
        return '📍';
    }
  };

  const getStatusMessage = () => {
    switch (locationStatus) {
      case 'waiting':
        return 'Iránytű navigáció...';
      case 'checking':
        return 'Helymeghatározás folyamatban...';
      case 'success':
        return 'Tökéletes! Megérkeztél.';
      case 'failed':
        return `Még nem vagy a megfelelő helyen. Távolság: ${distance}m`;
      case 'navigating':
        return `Navigálás... Hátralevő: ${distance}m`;
      default:
        return error || 'Helymeghatározás...';
    }
  };

  const getNextPageNumber = () => {
    return (data?.order || 1) + 1;
  };

  // Early success return
  if (locationCheckCompleted) {
    switch (data?.successComponent || 'link') {
      case 'link':
        return (
          <StoryBox title={data?.title || "Navigáció teszt"} titleColor="text-succ">
            <p className="text-sec text-lg leading-relaxed">
              {data?.successtext || "Sikeresen elérted a célpontot! A compass navigáció működik."}
            </p>
            <div className="flex justify-center mt-6">
              <Link 
                href={`/corvinus/${getNextPageNumber()}`}
                className="inline-flex items-center px-8 py-4 bg-succ text-white rounded-xl hover:opacity-80 transition-all duration-200 text-xl font-bold shadow-lg"
              >
                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {data?.linktext || 'Tovább'}
              </Link>
            </div>
          </StoryBox>
        );
      case 'story':
        return (
          <StoryBox title={data?.title || "Navigáció teszt"} titleColor="text-succ">
            <p className="text-sec text-lg leading-relaxed">
              {data?.successtext || "Sikeresen elérted a célpontot!"}
            </p>
          </StoryBox>
        );
      default:
        return (
          <StoryBox title={data?.title || "Navigáció teszt"} titleColor="text-succ">
            <p className="text-sec text-lg leading-relaxed">
              {data?.successtext || "Sikeresen elérted a célpontot!"}
            </p>
          </StoryBox>
        );
    }
  }

  return (
    <>
      {!locationCheckCompleted ? (
        <>
          {/* Gothic background element */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-gray-800 rounded-full opacity-10 -z-10"></div>
          
          {/* Title */}
          <h1 className="h1 text-sec">
            {data?.title || "Új iránytű teszt"}
          </h1>
          
          {/* Gothic Compass Navigation */}
          <div className="text-sec p-6 mb-8 relative z-10">
            <p className="text-lg md:text-xl leading-relaxed text-center mb-6">
              Fejlett iránytű - Kövesd a vörös nyilat a kincshez!
            </p>

            {/* VISIBLE DEBUG PANEL */}
            <div className="mb-6 p-4 bg-yellow-100 border-2 border-yellow-300 rounded-xl text-sm">
              <div className="text-center font-bold text-yellow-800 mb-3">🔍 SENSOR DEBUG PANEL</div>
              
              {/* Security & Permission Status */}
              <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded">
                <div className="text-xs">
                  <div><strong>🔒 Protocol:</strong> {window.location.protocol}</div>
                  <div><strong>🛡️ Secure Context:</strong> {window.isSecureContext ? '✅ Yes' : '❌ No (HTTPS Required!)'}</div>
                  <div><strong>🌐 Hostname:</strong> {window.location.hostname}</div>
                </div>
              </div>

              {/* DeviceOrientation Data */}
              <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded">
                <div className="font-bold text-blue-800 mb-2">📱 DeviceOrientation API</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><strong>Raw Alpha:</strong> {debugInfo.rawAlpha !== null ? debugInfo.rawAlpha.toFixed(2) + '°' : '❌ null'}</div>
                  <div><strong>Raw Beta:</strong> {debugInfo.rawBeta !== null ? debugInfo.rawBeta.toFixed(2) + '°' : '❌ null'}</div>
                  <div><strong>Raw Gamma:</strong> {debugInfo.rawGamma !== null ? debugInfo.rawGamma.toFixed(2) + '°' : '❌ null'}</div>
                  <div><strong>Event Count:</strong> {debugInfo.eventCount}</div>
                  <div><strong>Permission:</strong> {debugInfo.permissionStatus}</div>
                  <div><strong>Last Update:</strong> {debugInfo.lastUpdate || '❌ Never'}</div>
                </div>
                <div className="mt-2 text-center p-2 rounded" style={{
                  backgroundColor: debugInfo.permissionStatus.includes('SUCCESS') ? '#dcfce7' : 
                                 debugInfo.permissionStatus === 'granted' ? '#e0f2fe' : '#fef2f2',
                  border: debugInfo.permissionStatus.includes('SUCCESS') ? '1px solid #16a34a' : 
                         debugInfo.permissionStatus === 'granted' ? '1px solid #0288d1' : '1px solid #dc2626'
                }}>
                  <div><strong>🧭 Smart Compass:</strong> {
                    debugInfo.permissionStatus === 'ABSOLUTE_SUCCESS' ? '✅ ABSOLUTE (Earth-relative - Best!)' : 
                    debugInfo.permissionStatus === 'WEBKIT_SUCCESS' ? '🍎 WEBKIT (iOS Safari - Good!)' : 
                    debugInfo.permissionStatus === 'granted' ? '🔄 Permission granted, waiting for compass...' :
                    debugInfo.permissionStatus || '⚠️ Initializing...'
                  }</div>
                  <div><strong>Compass Heading:</strong> {alpha.toFixed(1)}°</div>
                  <div className="text-xs mt-1">
                    {debugInfo.permissionStatus === 'ABSOLUTE_SUCCESS' ? 'Using absolute orientation with tilt compensation' : 
                     debugInfo.permissionStatus === 'WEBKIT_SUCCESS' ? 'Using iOS Safari webkitCompassHeading' : 
                     'Attempting to detect best compass method...'}
                  </div>
                </div>
              </div>

              {/* Magnetometer Data */}
              <div className="mb-3 p-2 bg-purple-50 border border-purple-200 rounded">
                <div className="font-bold text-purple-800 mb-2">🧲 Magnetometer API</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><strong>X:</strong> {magnetometerData.x !== null ? magnetometerData.x.toFixed(2) : 'null'}</div>
                  <div><strong>Y:</strong> {magnetometerData.y !== null ? magnetometerData.y.toFixed(2) : 'null'}</div>
                  <div><strong>Z:</strong> {magnetometerData.z !== null ? magnetometerData.z.toFixed(2) : 'null'}</div>
                  <div><strong>Heading:</strong> {magnetometerData.heading !== null ? magnetometerData.heading.toFixed(1) + '°' : 'null'}</div>
                  <div><strong>Available:</strong> {magnetometerData.available ? '✅' : '❌'}</div>
                  <div><strong>Permission:</strong> {magnetometerData.permission}</div>
                </div>
              </div>

              {/* Accelerometer Data */}
              <div className="mb-3 p-2 bg-green-50 border border-green-200 rounded">
                <div className="font-bold text-green-800 mb-2">📐 Accelerometer API</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><strong>X:</strong> {accelerometerData.x !== null ? accelerometerData.x.toFixed(2) : 'null'}</div>
                  <div><strong>Y:</strong> {accelerometerData.y !== null ? accelerometerData.y.toFixed(2) : 'null'}</div>
                  <div><strong>Z:</strong> {accelerometerData.z !== null ? accelerometerData.z.toFixed(2) : 'null'}</div>
                  <div><strong>Available:</strong> {accelerometerData.available ? '✅' : '❌'}</div>
                  <div><strong>Permission:</strong> {accelerometerData.permission}</div>
                </div>
              </div>

              {/* Gyroscope Data */}
              <div className="mb-3 p-2 bg-orange-50 border border-orange-200 rounded">
                <div className="font-bold text-orange-800 mb-2">🌀 Gyroscope API</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><strong>X:</strong> {gyroscopeData.x !== null ? gyroscopeData.x.toFixed(2) : 'null'}</div>
                  <div><strong>Y:</strong> {gyroscopeData.y !== null ? gyroscopeData.y.toFixed(2) : 'null'}</div>
                  <div><strong>Z:</strong> {gyroscopeData.z !== null ? gyroscopeData.z.toFixed(2) : 'null'}</div>
                  <div><strong>Available:</strong> {gyroscopeData.available ? '✅' : '❌'}</div>
                  <div><strong>Permission:</strong> {gyroscopeData.permission}</div>
                </div>
              </div>
              
              {/* Smart Compass Status */}
              <div className="mb-3 p-2 bg-indigo-50 border border-indigo-200 rounded">
                <div className="font-bold text-indigo-800 mb-2">🔧 Smart Compass Status</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><strong>Active:</strong> {smartCompassActive ? '✅ Yes' : '🔄 Starting'}</div>
                  <div><strong>Method:</strong> {
                    debugInfo.permissionStatus === 'ABSOLUTE_SUCCESS' ? 'Absolute' :
                    debugInfo.permissionStatus === 'WEBKIT_SUCCESS' ? 'WebKit' : 'Detecting'
                  }</div>
                  <div><strong>Updates:</strong> {debugInfo.eventCount}</div>
                  <div><strong>Last Update:</strong> {debugInfo.lastUpdate || 'Never'}</div>
                </div>
              </div>

              {/* Smart Compass Accuracy Assessment */}
              <div className="mt-3 p-2 rounded" style={{
                backgroundColor: debugInfo.permissionStatus === 'ABSOLUTE_SUCCESS' ? '#dcfce7' : 
                               debugInfo.permissionStatus === 'WEBKIT_SUCCESS' ? '#e0f2fe' :
                               debugInfo.rawAlpha !== null ? '#fef3c7' : '#fef2f2',
                border: debugInfo.permissionStatus === 'ABSOLUTE_SUCCESS' ? '1px solid #16a34a' : 
                       debugInfo.permissionStatus === 'WEBKIT_SUCCESS' ? '1px solid #0288d1' :
                       debugInfo.rawAlpha !== null ? '1px solid #f59e0b' : '1px solid #dc2626'
              }}>
                <div className="font-bold text-center mb-1">🎯 SMART COMPASS ACCURACY</div>
                <div className="text-xs text-center">
                  {debugInfo.permissionStatus === 'ABSOLUTE_SUCCESS' ? 
                    '🎯 EXCELLENT: Absolute orientation with tilt compensation (Best possible!)' :
                    debugInfo.permissionStatus === 'WEBKIT_SUCCESS' ? 
                    '✅ VERY GOOD: iOS Safari webkitCompassHeading (Native compass)' :
                    debugInfo.rawAlpha !== null ?
                    '🔄 GOOD: Basic compass data received' :
                    debugInfo.eventCount > 0 ?
                    '❌ POOR: Events firing but no valid compass values' :
                    magnetometerData.available ?
                    '🧲 FALLBACK: No orientation data, using magnetometer' :
                    '⚠️ UNKNOWN: No sensor data available'
                  }
                </div>
                <div className="text-xs text-center mt-1" style={{
                  color: debugInfo.permissionStatus.includes('SUCCESS') ? '#16a34a' : 
                         debugInfo.rawAlpha !== null ? '#f59e0b' : '#dc2626',
                  fontWeight: 'bold'
                }}>
                  {debugInfo.permissionStatus === 'ABSOLUTE_SUCCESS' ? 
                    '🎯 SMART COMPASS: Using absolute orientation method' :
                    debugInfo.permissionStatus === 'WEBKIT_SUCCESS' ?
                    '� SMART COMPASS: Using iOS webkit method' :
                    debugInfo.rawAlpha !== null ? 
                    '🔄 SMART COMPASS: Active with basic orientation' : 
                    '⏸️ SMART COMPASS: Waiting for valid compass data'
                  }
                </div>
              </div>

              {/* Diagnostic Messages */}
              <div className="mt-3 text-xs">
                {!window.isSecureContext && (
                  <div className="text-red-700 font-bold">🚫 HTTPS REQUIRED: Sensors need secure connection!</div>
                )}
                {debugInfo.eventCount === 0 && !magnetometerData.available ? 
                  <div className="text-red-700">⚠️ No sensor data available - try alternative APIs</div> : 
                  <div className="text-green-700">✅ At least one sensor working</div>
                }
              </div>

              {/* Quick Fixes */}
              {!window.isSecureContext && (
                <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs">
                  <strong>💡 Quick Fix:</strong> Try accessing via HTTPS or localhost instead of HTTP
                </div>
              )}
            </div>

            {/* Permission Setup */}
            <div className="text-center mb-6">
              {!orientationPermissionGranted && (
                <button 
                  onClick={requestOrientationPermission}
                  className="inline-flex items-center px-6 py-3 bg-gray-800 text-white rounded-xl hover:opacity-80 transition-all duration-200 font-semibold mr-3 mb-3"
                >
                  🧭 Iránytű engedélyezése
                </button>
              )}
              
              {/* Serious Sensor Permissions Button */}
              <button 
                onClick={requestSeriousSensorPermissions}
                className="inline-flex items-center px-6 py-3 bg-purple-600 text-white rounded-xl hover:opacity-80 transition-all duration-200 font-semibold mr-3 mb-3"
              >
                🔬 Request All Sensor Permissions
              </button>

              {/* Chrome Sensor Test Button */}
              {debugInfo.eventCount === 0 && orientationPermissionGranted && (
                <button 
                  onClick={() => {
                    // Force test all possible sensor events
                    console.log('🧪 TESTING ALL SENSOR EVENTS...');
                    
                    // Test different event names
                    ['deviceorientation', 'deviceorientationabsolute', 'compassneedscalibration'].forEach(eventName => {
                      const testHandler = (e) => {
                        console.log(`✅ ${eventName} event fired:`, e);
                        setDebugInfo(prev => ({...prev, eventCount: prev.eventCount + 1}));
                      };
                      window.addEventListener(eventName, testHandler);
                      setTimeout(() => window.removeEventListener(eventName, testHandler), 5000);
                    });
                    
                    // Check Chrome sensor API
                    if ('Accelerometer' in window) {
                      console.log('✅ Generic Sensor API available');
                    } else {
                      console.log('❌ Generic Sensor API not available');
                    }
                  }}
                  className="inline-flex items-center px-6 py-3 bg-orange-600 text-white rounded-xl hover:opacity-80 transition-all duration-200 font-semibold mr-3 mb-3"
                >
                  🧪 Test Chrome Sensors
                </button>
              )}
              
              {!locationPermissionGranted && (
                <button 
                  onClick={requestLocationPermission}
                  disabled={isLoadingLocation}
                  className="inline-flex items-center px-6 py-3 bg-gray-700 text-white rounded-xl hover:opacity-80 transition-all duration-200 font-semibold mb-3"
                >
                  {isLoadingLocation ? '🔄 Helymeghatározás...' : '📍 GPS engedélyezése'}
                </button>
              )}
              
              <div className="text-sm text-gray-600">
                Iránytű: {orientationPermissionGranted ? '✅' : '❌'} | 
                GPS: {locationPermissionGranted ? '✅' : isLoadingLocation ? '🔄' : '❌'}
              </div>
            </div>

            {/* Location Error Display */}
            {locationError && (
              <div className="text-center mb-4 p-3 bg-red-100 border border-red-300 rounded-lg text-sm text-red-700">
                ⚠️ {locationError}
              </div>
            )}

            {/* Gothic Compass Display - PROVEN DESIGN from /compass */}
            {locationPermissionGranted && targetLat && targetLng && (
              <div className="flex flex-col items-center">
                {/* Location Info */}
                <div className="text-center mb-6 space-y-2 text-sm">
                  <div>📍 Jelenlegi pozíció: {coords.lat || 'Betöltés...'}, {coords.lon || 'Betöltés...'}</div>
                  <div>🎯 Célpont koordináták: {targetLat.toFixed(6)}, {targetLng.toFixed(6)}</div>
                  <div>📏 Távolság: {distance ? `${distance}m (${(distance/1000).toFixed(2)}km)` : 'Számítás...'}</div>
                  <div>🧭 Cél iránya: {targetBearing.toFixed(1)}°</div>
                  <div>📱 Telefon iránya (Alpha): {alpha.toFixed(1)}°</div>
                  <div className="text-xs text-green-600 font-medium">🔄 Iránytű kalibráció: 3 másodpercenként</div>
                </div>

                {/* PROVEN Compass from /compass page with Gothic styling */}
                <div className="relative w-80 h-80 mb-6" style={{
                  background: 'linear-gradient(135deg, #2c3e50, #34495e)',
                  borderRadius: '50%',
                  border: '4px solid #8B4513',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                  overflow: 'hidden'
                }}>
                  {/* Compass ring markings - PROVEN DESIGN */}
                  <div style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    background: `
                      radial-gradient(circle, transparent 45%, rgba(255,255,255,0.1) 46%, rgba(255,255,255,0.1) 48%, transparent 49%),
                      conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,0.2) 5deg, transparent 10deg, 
                                   transparent 85deg, rgba(255,255,255,0.2) 90deg, transparent 95deg,
                                   transparent 175deg, rgba(255,255,255,0.2) 180deg, transparent 185deg,
                                   transparent 265deg, rgba(255,255,255,0.2) 270deg, transparent 275deg)
                    `,
                    borderRadius: '50%'
                  }} />

                  {/* TARGET DOT - Red dot that points to target - PROVEN LOGIC */}
                  <div
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      width: 20,
                      height: 20,
                      background: 'radial-gradient(circle, #dc2626, #991b1b)',
                      borderRadius: '50%',
                      border: '3px solid #fff',
                      boxShadow: '0 0 20px #dc2626',
                      transform: `translate(-50%, -120px) rotate(${smoothTargetRotation}deg)`,
                      transformOrigin: '50% 120px',
                      zIndex: 3
                    }}
                  />

                  {/* TARGET ARROW - Arrow pointing to target - PROVEN LOGIC */}
                  <div
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      width: 0,
                      height: 0,
                      borderLeft: '8px solid transparent',
                      borderRight: '8px solid transparent',
                      borderBottom: '20px solid #dc2626',
                      transform: `translate(-50%, -110px) rotate(${smoothTargetRotation}deg)`,
                      transformOrigin: '50% 110px',
                      zIndex: 2
                    }}
                  />

                  {/* Center point - PROVEN DESIGN */}
                  <div
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      width: 12,
                      height: 12,
                      background: 'radial-gradient(circle, #fff, #ccc)',
                      borderRadius: '50%',
                      border: '2px solid #333',
                      transform: 'translate(-50%, -50%)',
                      zIndex: 4
                    }}
                  />
                </div>

                {/* Instructions */}
                <div className="text-center p-4 bg-gray-800 bg-opacity-10 rounded-xl border border-gray-300">
                  <div className="text-lg font-bold text-gray-800 mb-2">
                    🔴 Intelligens Iránytű
                  </div>
                  <div className="text-sm text-gray-600 mb-2">
                    A vörös pont és nyíl mindig a célpont felé mutat. Tartsd a telefont vízszintesen és fordulj, amíg a nyíl előre nem mutat.
                  </div>
                  <div className="text-xs text-blue-600">
                    ✨ Fejlett algoritmus: automatikusan észleli a legjobb iránytű módszert (absolute orientation vagy iOS webkit)
                  </div>
                </div>

                {/* Auto-check when close */}
                {distance && distance <= allowedRadius && (
                  <div className="mt-4 p-4 bg-green-100 border border-green-300 rounded-xl text-center">
                    <div className="text-green-800 font-bold">🎉 Megérkeztél a célponthoz!</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Status Display */}
          <div className={`rounded-xl p-6 mb-8 border relative z-10 ${
            locationStatus === 'success' ? 'bg-pri border-succ border-opacity-30' :
            locationStatus === 'failed' ? 'bg-pri border-succ border-opacity-30' :
            locationStatus === 'error' ? 'bg-pri border-succ border-opacity-30' :
            locationStatus === 'checking' ? 'bg-pri border-sec border-opacity-30' :
            'bg-pri border-sec border-opacity-30'
          }`}>
            <div className="flex items-center justify-center mb-3">
              {getStatusIcon()}
              <span className="ml-3 text-lg font-medium text-sec">
                {getStatusMessage()}
              </span>
            </div>
            
            {currentLocation && (
              <div className="text-center text-sm text-sec space-y-1 opacity-70">
                <div>Pontosság: ~{Math.round(currentLocation.accuracy)}m</div>
                <div>Időbélyeg: {currentLocation.timestamp.toLocaleTimeString()}</div>
              </div>
            )}
          </div>

          {/* Only show skip option after location check attempt */}
          {locationStatus === 'failed' && (
            <div className="text-center space-y-4 relative z-10">
              <button
                onClick={skipLocationCheck}
                className="inline-flex items-center px-6 py-3 bg-sec text-white rounded-xl hover:opacity-80 transition-all duration-200"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Feladat átugása
              </button>
            </div>
          )}

          {/* Help text */}
          <div className="text-center text-sec opacity-70">
            <p className="text-sm">
              {data?.helptext || "Kövesd a vörös nyilat a megadott koordinátákhoz."}
            </p>
          </div>
        </>
      ) : null}
    </>
  );
}