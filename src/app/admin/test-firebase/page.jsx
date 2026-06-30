'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { centralAuth, centralDB, appDB, appAuth } from '../../../lib/firebase-config';
import { useAuth as useCentralAuth } from '../../../contexts/CentralAuthContext';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import Link from 'next/link';
import AdminNavbar from '../../../components/AdminNavbar';

export default function FirebaseTestPage() {
  const { user, userProfile, loading, signInWithGoogle, logout, hasAppAccess, isAdmin } = useCentralAuth();
  const [appProjectUser, setAppProjectUser] = useState(null);
  const [testResults, setTestResults] = useState({
    centralAuth: '⏳ Testing...',
    centralDB: '⏳ Testing...',
    appDB: '⏳ Testing...',
    userProfile: '⏳ Testing...',
    appAuth: '⏳ Testing...',
    appUserDoc: '⏳ Testing...'
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(appAuth, (nextUser) => {
      setAppProjectUser(nextUser);
    });

    return () => unsubscribe();
  }, []);

  // Test Firebase connections
  useEffect(() => {
    const runTests = async () => {
      const results = { ...testResults };

      // Test Central Auth
      try {
        results.centralAuth = centralAuth ? '✅ Connected' : '❌ Failed';
      } catch (error) {
        results.centralAuth = `❌ Error: ${error.message}`;
      }

      // Test Central DB (users collection)
      try {
        await getDocs(collection(centralDB, 'users'));
        results.centralDB = '✅ Connected to central users database';
      } catch (error) {
        results.centralDB = `❌ Error: ${error.message}`;
      }

      // Test App DB (programs collection)
      try {
        const programsSnapshot = await getDocs(collection(appDB, 'programs'));
        results.appDB = `✅ Connected to app database (${programsSnapshot.docs.length} programs found)`;
      } catch (error) {
        results.appDB = `❌ Error: ${error.message}`;
      }

      // Test App Auth
      if (appProjectUser) {
        results.appAuth = `✅ Signed in to app project: ${appProjectUser.uid}`;
      } else {
        results.appAuth = '❌ No app-project auth session';
      }

      // Test app_users document for app auth user
      if (appProjectUser) {
        try {
          const appUserRef = doc(appDB, 'app_users', appProjectUser.uid);
          const appUserSnap = await getDoc(appUserRef);

          if (appUserSnap.exists()) {
            const appUserData = appUserSnap.data();
            results.appUserDoc = `✅ app_users found | isAdmin: ${String(appUserData.isAdmin)} | hasAccess: ${String(appUserData.hasAccess)}`;
          } else {
            results.appUserDoc = '❌ No app_users document for current app auth UID';
          }
        } catch (error) {
          results.appUserDoc = `❌ Error: ${error.message}`;
        }
      } else {
        results.appUserDoc = '⚪ Cannot check without app-project auth session';
      }

      // Test User Profile
      if (user && userProfile) {
        results.userProfile = `✅ User profile loaded: ${userProfile.email}`;
      } else if (user && !userProfile) {
        results.userProfile = '⚠️ User signed in but profile not loaded';
      } else {
        results.userProfile = '⚪ Not signed in';
      }

      setTestResults(results);
    };

    runTests();
  }, [user, userProfile, appProjectUser]);

  if (loading) {
    return (
      <>
        <AdminNavbar />
        <div className="max-w-4xl mx-auto py-6 px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <div className="text-gray-600">Loading authentication...</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminNavbar />
      <div className="max-w-4xl mx-auto py-6 px-4">
      {/* Header */}
      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">🔥 Firebase Dual Setup Test</h1>
              <p className="text-gray-600 mt-1">Testing central user authentication + app-specific database</p>
            </div>
            <Link
              href="/admin"
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium"
            >
              ← Back to Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Connection Tests */}
      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Connection Tests</h2>
        </div>
        <div className="p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="font-medium">Central Authentication:</span>
              <span>{testResults.centralAuth}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="font-medium">Central Database (Users):</span>
              <span>{testResults.centralDB}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="font-medium">App Database (Programs):</span>
              <span>{testResults.appDB}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="font-medium">App Project Authentication:</span>
              <span>{testResults.appAuth}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="font-medium">app_users Document:</span>
              <span>{testResults.appUserDoc}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="font-medium">User Profile:</span>
              <span>{testResults.userProfile}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Authentication Section */}
      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Authentication Status</h2>
        </div>
        <div className="p-6">
          {user ? (
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                {user.photoURL && (
                  <img 
                    src={user.photoURL} 
                    alt={user.displayName} 
                    className="w-12 h-12 rounded-full"
                  />
                )}
                <div>
                  <div className="font-semibold text-gray-900">{user.displayName}</div>
                  <div className="text-gray-600">{user.email}</div>
                </div>
              </div>
              
              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-3 bg-blue-50 rounded">
                  <div className="text-sm text-blue-800 font-medium">App Access</div>
                  <div className="text-lg font-bold text-blue-600">
                    {hasAppAccess() ? '✅ Granted' : '❌ Denied'}
                  </div>
                </div>
                <div className="p-3 bg-purple-50 rounded">
                  <div className="text-sm text-purple-800 font-medium">Admin Rights</div>
                  <div className="text-lg font-bold text-purple-600">
                    {isAdmin() ? '✅ Admin' : '⚪ User'}
                  </div>
                </div>
                <div className="p-3 bg-green-50 rounded">
                  <div className="text-sm text-green-800 font-medium">User Role</div>
                  <div className="text-lg font-bold text-green-600">
                    {userProfile?.role || 'N/A'}
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={logout}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium"
                >
                  🚪 Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-gray-500 mb-4">Not signed in</div>
              <button
                onClick={signInWithGoogle}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium flex items-center mx-auto"
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Sign in with Google
              </button>
            </div>
          )}
        </div>
      </div>

      {/* User Profile Debug */}
      {user && userProfile && (
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">User Profile Debug</h2>
          </div>
          <div className="p-6">
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(userProfile, null, 2)}
            </pre>
          </div>
        </div>
      )}

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">UID Debug</h2>
        </div>
        <div className="p-6 space-y-3 text-sm">
          <div className="bg-gray-100 p-3 rounded">
            <div className="font-medium text-gray-900 mb-1">Central Auth UID</div>
            <div className="break-all text-gray-700">{user?.uid || 'Not signed in'}</div>
          </div>
          <div className="bg-gray-100 p-3 rounded">
            <div className="font-medium text-gray-900 mb-1">App Auth UID</div>
            <div className="break-all text-gray-700">{appProjectUser?.uid || 'No app-project auth session'}</div>
          </div>
          <div className="bg-gray-100 p-3 rounded">
            <div className="font-medium text-gray-900 mb-1">What must match Firestore rules</div>
            <div className="text-gray-700">
              The document path must be <code>app_users/{'{appAuth.uid}'}</code> and that document must have <code>isAdmin: true</code>.
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}