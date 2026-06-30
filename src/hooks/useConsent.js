'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/CentralAuthContext';
import { useSession } from './useSession';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

const GPS_BOOTSTRAP_STATUS_KEY = 'gpsPermissionBootstrapStatus';
const GPS_AUTO_PROMPT_ATTEMPTED_KEY = 'gpsAutoPromptAttempted';

async function bootstrapGeolocationPermission() {
  if (typeof window === 'undefined' || !('geolocation' in navigator)) {
    sessionStorage.setItem(GPS_BOOTSTRAP_STATUS_KEY, 'unavailable');
    sessionStorage.setItem(GPS_AUTO_PROMPT_ATTEMPTED_KEY, '1');
    return;
  }

  sessionStorage.setItem(GPS_AUTO_PROMPT_ATTEMPTED_KEY, '1');

  try {
    await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        () => resolve(),
        (error) => reject(error),
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    });

    sessionStorage.setItem(GPS_BOOTSTRAP_STATUS_KEY, 'granted');
  } catch (error) {
    if (error?.code === error?.PERMISSION_DENIED) {
      sessionStorage.setItem(GPS_BOOTSTRAP_STATUS_KEY, 'denied');
      return;
    }

    sessionStorage.setItem(GPS_BOOTSTRAP_STATUS_KEY, 'error');
  }
}

export function useConsent() {
  const [hasConsent, setHasConsent] = useState(null); // null = loading, false = no consent, true = has consent
  const [showConsentPopup, setShowConsentPopup] = useState(false);
  const { user } = useAuth();
  const { sessionId, sessionValid } = useSession();

  useEffect(() => {
    const checkUserConsent = async () => {
      if (!sessionValid) {
        setHasConsent(null);
        return;
      }

      try {
        if (user) {
          // User is logged in, check their Firestore document
          const userRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userRef);
          
          if (userSnap.exists()) {
            const userData = userSnap.data();
            if (userData.consent && userData.consent.timestamp) {
              // Check if consent is still valid (within last 30 days)
              const consentDate = new Date(userData.consent.timestamp);
              const now = new Date();
              const daysDiff = (now - consentDate) / (1000 * 60 * 60 * 24);
              
              if (daysDiff < 30) {
                setHasConsent(true);
              } else {
                // Consent expired
                setHasConsent(false);
              }
            } else {
              setHasConsent(false);
            }
          } else {
            setHasConsent(false);
          }
        } else {
          // Anonymous user, check localStorage with session validation
          const storedConsent = localStorage.getItem('anonymousConsent');
          if (storedConsent) {
            try {
              const consent = JSON.parse(storedConsent);
              const consentDate = new Date(consent.timestamp);
              const now = new Date();
              const hoursDiff = (now - consentDate) / (1000 * 60 * 60);
              
              // Anonymous consent valid for 1 hour
              if (hoursDiff < 1) {
                setHasConsent(true);
              } else {
                localStorage.removeItem('anonymousConsent');
                setHasConsent(false);
              }
            } catch (error) {
              console.error('Error parsing anonymous consent:', error);
              localStorage.removeItem('anonymousConsent');
              setHasConsent(false);
            }
          } else {
            setHasConsent(false);
          }
        }
      } catch (error) {
        console.error('Error checking user consent:', error);
        setHasConsent(false);
      }
    };

    checkUserConsent();
  }, [user, sessionId, sessionValid]);

  const requestConsent = () => {
    if (hasConsent === false) {
      setShowConsentPopup(true);
    }
    return hasConsent;
  };

  const handleConsentGiven = async () => {
    try {
      if (user) {
        // Save consent to user's Firestore document
        const userRef = doc(db, 'users', user.uid);
        const consentData = {
          consent: {
            timestamp: new Date().toISOString(),
            dataProcessing: true,
            locationTracking: true,
            photoAnalysis: true,
            termsAndConditions: true,
            version: '1.0' // for tracking consent version changes
          }
        };
        
        await setDoc(userRef, consentData, { merge: true });
      } else {
        // Anonymous user - save to localStorage with 1-hour expiry
        const consentData = {
          timestamp: new Date().toISOString(),
          dataProcessing: true,
          locationTracking: true,
          photoAnalysis: true,
          termsAndConditions: true,
          sessionId: sessionId // tie consent to current session
        };
        localStorage.setItem('anonymousConsent', JSON.stringify(consentData));
      }

      await bootstrapGeolocationPermission();
      
      setHasConsent(true);
      setShowConsentPopup(false);
    } catch (error) {
      console.error('Error saving consent:', error);
      // Fallback to localStorage if Firestore fails
      const consentData = {
        timestamp: new Date().toISOString(),
        dataProcessing: true,
        locationTracking: true,
        photoAnalysis: true,
        termsAndConditions: true,
        sessionId: sessionId
      };
      localStorage.setItem('anonymousConsent', JSON.stringify(consentData));

      await bootstrapGeolocationPermission();

      setHasConsent(true);
      setShowConsentPopup(false);
    }
  };

  const handleConsentDeclined = () => {
    setShowConsentPopup(false);
    // Don't set hasConsent to true, so it will ask again next time
  };

  return {
    hasConsent,
    showConsentPopup,
    requestConsent,
    handleConsentGiven,
    handleConsentDeclined,
    setShowConsentPopup
  };
}