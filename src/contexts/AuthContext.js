'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  signOut,
  signInWithPopup,
  GoogleAuthProvider 
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

const AuthContext = createContext({});

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is admin
  const isAdmin = () => {
    return userProfile?.role === 'admin' || userProfile?.isAdmin === true;
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Check if user profile exists, create if not
      await createOrUpdateUserProfile(user);
      
      return user;
    } catch (error) {
      console.error('Error signing in with Google:', error);
      throw error;
    }
  };

  // Create or update user profile in Firestore
  const createOrUpdateUserProfile = async (user) => {
    if (!user) return;
    
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      // Create new user profile
      const newUserProfile = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        role: 'user', // default role
        isAdmin: false,
        difficulty: 'normal', // default difficulty
        createdAt: new Date(),
        lastLoginAt: new Date(),
      };
      
      await setDoc(userRef, newUserProfile);
      setUserProfile(newUserProfile);
    } else {
      // Update existing user profile
      const existingProfile = userSnap.data();
      const updatedProfile = {
        ...existingProfile,
        lastLoginAt: new Date(),
        displayName: user.displayName,
        photoURL: user.photoURL,
        // Add difficulty field if it doesn't exist
        ...(existingProfile.difficulty ? {} : { difficulty: 'normal' })
      };
      
      await setDoc(userRef, updatedProfile, { merge: true });
      setUserProfile(updatedProfile);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        await createOrUpdateUserProfile(user);
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Update user difficulty in database
  const updateUserDifficulty = async (difficulty) => {
    if (!user) {
      // For non-logged-in users, just save to localStorage
      localStorage.setItem('difficulty', difficulty);
      return;
    }
    
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, { difficulty }, { merge: true });
      
      // Update local user profile state
      setUserProfile(prev => ({
        ...prev,
        difficulty
      }));
      
      // Also save to localStorage as backup
      localStorage.setItem('difficulty', difficulty);
    } catch (error) {
      console.error('Error updating user difficulty:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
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
    updateUserDifficulty
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
