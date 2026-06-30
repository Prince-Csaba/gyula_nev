'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../contexts/CentralAuthContext';
import { useSession } from '../hooks/useSession';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import ConsentPopup from './universal/ConsentPopup';
import { useTranslations } from '../hooks/useTranslations';

export default function ConsentGuard({ children }) {
  const [hasConsent, setHasConsent] = useState(null); // null = loading, false = no consent, true = has consent
  const [showConsentPopup, setShowConsentPopup] = useState(false);
  const [isCheckingConsent, setIsCheckingConsent] = useState(true);
  
  const { user } = useAuth();
  const { sessionId, sessionValid } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  // Extract collection and language from pathname for theming
  const getPageData = () => {
    const pathParts = pathname.split('/');
    const language = pathParts[1] || 'hu';
    const collection = pathParts[2] || 'corvinus';
    return { language, collection };
  };

  const pageData = getPageData();

  // Check if current route requires consent (skip admin, API, static routes)
  const requiresConsent = () => {
    const protectedRoutes = ['/hu/', '/en/', '/de/'];
    const skipRoutes = ['/admin', '/api', '/_next', '/favicon'];
    
    // Skip consent check for admin, API, and static routes
    if (skipRoutes.some(route => pathname.startsWith(route))) {
      return false;
    }
    
    // Check if it's a story route that needs consent
    return protectedRoutes.some(route => pathname.startsWith(route)) && 
           (pathname.includes('/corvinus/') || pathname.includes('/areopolis/'));
  };

  // Check consent status
  const checkConsentStatus = async () => {
    if (!requiresConsent()) {
      setIsCheckingConsent(false);
      return;
    }

    // TEMPORARY: Always allow access for content development
    // TODO: Re-enable consent checking when ready for production
    setHasConsent(true);
    setIsCheckingConsent(false);
    return;

    /* DISABLED CONSENT LOGIC - UNCOMMENT WHEN READY:
    try {
      if (user) {
        // Logged-in user: check Firestore
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const userData = userSnap.data();
          if (userData.consent && userData.consent.timestamp) {
            const consentDate = new Date(userData.consent.timestamp);
            const now = new Date();
            const daysDiff = (now - consentDate) / (1000 * 60 * 60 * 24);
            
            if (daysDiff < 30) {
              setHasConsent(true);
              setIsCheckingConsent(false);
              return;
            }
          }
        }
      } else if (sessionValid) {
        // Anonymous user: check localStorage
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
              setIsCheckingConsent(false);
              return;
            } else {
              localStorage.removeItem('anonymousConsent');
            }
          } catch (error) {
            console.error('Error parsing anonymous consent:', error);
            localStorage.removeItem('anonymousConsent');
          }
        }
      }
      
      // No valid consent found
      setHasConsent(false);
      setShowConsentPopup(true);
      setIsCheckingConsent(false);
      
    } catch (error) {
      console.error('Error checking consent:', error);
      setHasConsent(false);
      setShowConsentPopup(true);
      setIsCheckingConsent(false);
    }
    */
  };

  // Handle consent acceptance
  const handleConsentAccept = async () => {
    try {
      if (user) {
        // Save to Firestore for logged users
        const userRef = doc(db, 'users', user.uid);
        const consentData = {
          consent: {
            timestamp: new Date().toISOString(),
            dataProcessing: true,
            locationTracking: true,
            photoAnalysis: true,
            termsAndConditions: true,
            version: '1.0'
          }
        };
        await setDoc(userRef, consentData, { merge: true });
      } else {
        // Save to localStorage for anonymous users (1 hour expiry)
        const consentData = {
          timestamp: new Date().toISOString(),
          dataProcessing: true,
          locationTracking: true,
          photoAnalysis: true,
          termsAndConditions: true,
          sessionId: sessionId
        };
        localStorage.setItem('anonymousConsent', JSON.stringify(consentData));
      }
      
      setHasConsent(true);
      setShowConsentPopup(false);
    } catch (error) {
      console.error('Error saving consent:', error);
      // Fallback to localStorage
      const consentData = {
        timestamp: new Date().toISOString(),
        dataProcessing: true,
        locationTracking: true,
        photoAnalysis: true,
        termsAndConditions: true
      };
      localStorage.setItem('anonymousConsent', JSON.stringify(consentData));
      setHasConsent(true);
      setShowConsentPopup(false);
    }
  };

  // Handle consent decline
  const handleConsentDecline = () => {
    setShowConsentPopup(false);
    // Redirect to home page or collection main page
    const { language, collection } = pageData;
    router.push(`/${language}/${collection}`);
  };

  // Check consent on mount and route changes
  useEffect(() => {
    checkConsentStatus();
  }, [user, sessionValid, pathname]);

  // Show loading while checking consent
  if (isCheckingConsent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-50 to-stone-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stone-600 mx-auto mb-4"></div>
          <p className="text-stone-600">Checking permissions...</p>
        </div>
      </div>
    );
  }

  // Show consent popup if needed
  if (requiresConsent() && !hasConsent && showConsentPopup) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <ConsentPopup
          isOpen={true}
          onClose={handleConsentDecline}
          onAccept={handleConsentAccept}
          language={pageData.language}
          data={pageData}
        />
      </div>
    );
  }

  // Block access if consent required but not given
  if (requiresConsent() && hasConsent === false && !showConsentPopup) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-50 to-stone-100">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg border border-stone-200">
          <h2 className="text-xl font-bold text-stone-800 mb-4">Access Restricted</h2>
          <p className="text-stone-600 mb-6">You need to accept our terms to access this content.</p>
          <button
            onClick={() => setShowConsentPopup(true)}
            className="px-6 py-3 bg-stone-600 text-white rounded-lg hover:bg-stone-700 transition-colors"
          >
            Review Terms
          </button>
        </div>
      </div>
    );
  }

  return children;
}