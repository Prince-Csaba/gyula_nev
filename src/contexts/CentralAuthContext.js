'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  signOut,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithCredential,
  getRedirectResult
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { centralAuth, centralDB, appDB, appAuth } from '../lib/firebase-config';

const AuthContext = createContext({});

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Current app identifier - you'll need to set this per app
  const APP_ID = 'tatai-patara-2026';
  const APP_NAME = 'Tatai Patara 2026';

  // Check if user has access to this app
  const hasAppAccess = () => {
    if (!userProfile) return false;
    return userProfile.appPermissions?.[APP_ID]?.hasAccess === true || 
           userProfile.role === 'super_admin';
  };

  // Check if user is admin for this specific app
  const isAdmin = () => {
    if (!userProfile) return false;
    return userProfile.appPermissions?.[APP_ID]?.isAdmin === true || 
           userProfile.role === 'super_admin';
  };

  // Sign in with Google (using central auth)
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(centralAuth, provider);
      const user = result.user;

      await ensureAppAuthSession(result, true);
      
      // Create or update user profile in central database
      await createOrUpdateUserProfile(user);
      
      return user;
    } catch (error) {
      console.error('Error signing in with Google:', error);
      throw error;
    }
  };

  const ensureAppAuthSession = async (centralSignInResult = null, allowInteractiveFallback = false) => {
    if (appAuth.currentUser) {
      return appAuth.currentUser;
    }

    const provider = new GoogleAuthProvider();

    if (centralSignInResult) {
      const credential = GoogleAuthProvider.credentialFromResult(centralSignInResult);
      if (credential) {
        try {
          const appResult = await signInWithCredential(appAuth, credential);
          return appResult.user;
        } catch (appAuthError) {
          console.warn('App-specific auth credential sign-in failed:', appAuthError);
        }
      }
    }

    try {
      const redirectResult = await getRedirectResult(appAuth);
      if (redirectResult?.user) {
        return redirectResult.user;
      }
    } catch (redirectError) {
      console.warn('App-specific auth redirect result failed:', redirectError);
    }

    if (allowInteractiveFallback) {
      try {
        const appPopupResult = await signInWithPopup(appAuth, provider);
        return appPopupResult.user;
      } catch (popupError) {
        console.warn('App-specific auth popup sign-in failed:', popupError);
      }
    }

    return null;
  };

  // Create or update user profile in CENTRAL database
  const createOrUpdateUserProfile = async (user) => {
    if (!user) return;
    
    // Work with CENTRAL user database
    const centralUserRef = doc(centralDB, 'users', user.uid);
    const centralUserSnap = await getDoc(centralUserRef);
    
    let userProfileData;
    
    if (!centralUserSnap.exists()) {
      // Create new user profile in CENTRAL database
      userProfileData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        role: 'user', // 'user', 'admin', 'super_admin'
        createdAt: new Date(),
        lastLoginAt: new Date(),
        
        // App permissions system
        appPermissions: {
          [APP_ID]: {
            hasAccess: true, // Give access to current app by default
            isAdmin: false,
            grantedAt: new Date(),
            appName: APP_NAME
          }
        },
        
        // Global user preferences
        preferences: {
          language: 'hu', // default language
          theme: 'light',
          difficulty: 'normal'
        }
      };
      
      await setDoc(centralUserRef, userProfileData);
    } else {
      // Update existing user profile in CENTRAL database
      const existingProfile = centralUserSnap.data();
      
      // Ensure this app is in their permissions (grant access if first time)
      const currentAppPermission = existingProfile.appPermissions?.[APP_ID] || {
        hasAccess: true,
        isAdmin: false,
        grantedAt: new Date(),
        appName: APP_NAME
      };
      
      userProfileData = {
        ...existingProfile,
        lastLoginAt: new Date(),
        displayName: user.displayName,
        photoURL: user.photoURL,
        
        // Update app permissions
        appPermissions: {
          ...existingProfile.appPermissions,
          [APP_ID]: currentAppPermission
        },
        
        // Ensure preferences exist
        preferences: {
          language: 'hu',
          theme: 'light',
          difficulty: 'normal',
          ...existingProfile.preferences
        }
      };
      
      await setDoc(centralUserRef, userProfileData, { merge: true });
    }
    
    setUserProfile(userProfileData);
    
    // Also sync basic user info to app-specific database (optional)
    await syncUserToAppDatabase(user, userProfileData);
  };

  // Sync basic user info to app-specific database
  const syncUserToAppDatabase = async (user, profileData) => {
    // Optional sync: only try when app-specific auth session is active.
    const appUser = appAuth.currentUser;
    if (!appUser) {
      return;
    }

    try {
      const appUserRef = doc(appDB, 'app_users', appUser.uid);
      
      // Only sync essential data, not full profile
      const appUserData = {
        uid: appUser.uid,
        centralUid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        lastSyncAt: new Date(),
        hasAccess: profileData.appPermissions?.[APP_ID]?.hasAccess || false,
        isAdmin: profileData.appPermissions?.[APP_ID]?.isAdmin || false,
        // App-specific user preferences can go here
        difficulty: profileData.preferences?.difficulty || 'normal'
      };
      
      await setDoc(appUserRef, appUserData, { merge: true });
    } catch (error) {
      if (error?.code !== 'permission-denied') {
        console.error('Error syncing user to app database:', error);
      }
      // Don't throw - this is not critical for user auth
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(centralAuth, async (user) => {
      if (user) {
        setUser(user);
        await ensureAppAuthSession();
        await createOrUpdateUserProfile(user);
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Update user preferences in central database
  const updateUserPreferences = async (preferences) => {
    if (!user) {
      // For non-logged-in users, save to localStorage
      Object.keys(preferences).forEach(key => {
        localStorage.setItem(key, preferences[key]);
      });
      return;
    }
    
    try {
      const centralUserRef = doc(centralDB, 'users', user.uid);
      await setDoc(centralUserRef, { 
        preferences: {
          ...userProfile?.preferences,
          ...preferences
        }
      }, { merge: true });
      
      // Update local state
      setUserProfile(prev => ({
        ...prev,
        preferences: {
          ...prev?.preferences,
          ...preferences
        }
      }));
      
      // Also sync to app database
      if (preferences.difficulty) {
        if (appAuth.currentUser) {
          const appUserRef = doc(appDB, 'app_users', appAuth.currentUser.uid);
          await setDoc(appUserRef, { difficulty: preferences.difficulty }, { merge: true });
        }
      }
      
      // Save to localStorage as backup
      Object.keys(preferences).forEach(key => {
        localStorage.setItem(key, preferences[key]);
      });
    } catch (error) {
      console.error('Error updating user preferences:', error);
      throw error;
    }
  };

  // Legacy method for backward compatibility
  const updateUserDifficulty = async (difficulty) => {
    await updateUserPreferences({ difficulty });
  };

  const logout = async () => {
    try {
      // Sign out from app-specific auth first (best effort)
      try {
        await signOut(appAuth);
      } catch (appAuthError) {
        console.warn('App-specific auth sign-out failed:', appAuthError);
      }

      await signOut(centralAuth);
      setUser(null);
      setUserProfile(null);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    signInWithGoogle,
    logout,
    isAdmin,
    hasAppAccess,
    updateUserDifficulty, // backward compatibility
    updateUserPreferences,
    
    // App info
    appId: APP_ID,
    appName: APP_NAME
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};