'use client';

import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, query, orderBy, limit, Timestamp } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import Link from 'next/link';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/CentralAuthContext';

export default function FirebaseApp() {
  const { user, logout } = useAuth();
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [testMessage, setTestMessage] = useState('');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Test Firebase connection
    const testConnection = async () => {
      try {
        // Test Firestore connection
        await getDocs(collection(db, 'test'));
        setConnectionStatus('connected');
      } catch (error) {
        console.error('Firebase connection error:', error);
        console.error('Error details:', {
          code: error.code,
          message: error.message,
          customData: error.customData
        });
        setConnectionStatus('error');
      }
    };

    testConnection();
  }, []);

  const handleAnonymousSignIn = async () => {
    try {
      setLoading(true);
      const { auth } = await import('../../lib/firebase');
      await signInAnonymously(auth);
    } catch (error) {
      console.error('Anonymous sign in error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      setLoading(true);
      await logout();
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setLoading(false);
    }
  };

  const addTestDocument = async () => {
    if (!testMessage.trim()) return;

    try {
      setLoading(true);
      await addDoc(collection(db, 'test'), {
        message: testMessage,
        timestamp: new Date(),
        userId: user?.uid || 'anonymous'
      });
      setTestMessage('');
      await fetchDocuments();
    } catch (error) {
      console.error('Error adding document:', error);
      if (error instanceof FirebaseError) {
        console.error('Firebase error details:', {
          code: error.code,
          message: error.message,
          customData: error.customData
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const addCorvinusTestData = async () => {
    try {
      setLoading(true);
      
      // Add sample data for the corvinus collection
      await addDoc(collection(db, 'corvinus'), {
        order: 1,
        componentName: 'Introduction',
        title: 'Welcome to Gyula Castle',
        content: 'Welcome to the historic Gyula Castle! This magnificent fortress has stood for centuries, witnessing the rise and fall of empires. Join us on this journey through time as we explore its rich history and hidden secrets.',
        createdAt: new Date()
      });

      console.log('Corvinus test data added successfully!');
      alert('Corvinus test data added! You can now visit /corvinus/1');
    } catch (error) {
      console.error('Error adding corvinus test data:', error);
      alert('Error adding test data. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const q = query(collection(db, 'test'), orderBy('timestamp', 'desc'), limit(10));
      const querySnapshot = await getDocs(q);
      const docs = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDocuments(docs);
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  useEffect(() => {
    if (connectionStatus === 'connected') {
      fetchDocuments();
    }
  }, [connectionStatus]);

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connecting': return 'text-yellow-600';
      case 'connected': return 'text-green-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connecting': return 'Connecting...';
      case 'connected': return 'Connected';
      case 'error': return 'Connection Error';
      default: return 'Unknown';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-700 flex flex-col items-center justify-center p-4 font-sans text-white">
      <div className="max-w-4xl w-full space-y-8">
        
        {/* Main Header */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl shadow-xl p-8 border border-gray-700">
          <h1 className="text-4xl font-bold text-center mb-4">
            <span className="text-amber-300">Firebase</span> Connection POC
          </h1>
          <p className="text-gray-300 text-center text-lg">
            Testing Firebase Authentication and Firestore Database
          </p>
        </div>

        {/* Demo Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Castle Explorer Card */}
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 bg-opacity-80 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-purple-300">
            <div className="text-center">
              <div className="text-4xl mb-3">🏰</div>
              <h3 className="text-xl font-bold text-white mb-2">Castle Explorer</h3>
              <p className="text-purple-100 text-sm">Discover medieval castles and their fascinating histories</p>
            </div>
          </div>

          {/* Historical Facts Card */}
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 bg-opacity-80 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-blue-300">
            <div className="text-center">
              <div className="text-4xl mb-3">📚</div>
              <h3 className="text-xl font-bold text-white mb-2">Historical Facts</h3>
              <p className="text-blue-100 text-sm">Learn fascinating facts about medieval history</p>
            </div>
          </div>

          {/* Interactive Quiz Card */}
          <a
            href="/photocheck"
            className="bg-gradient-to-br from-green-500 to-emerald-500 bg-opacity-80 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-green-300 hover:scale-105 transition-transform duration-200 cursor-pointer"
          >
            <div className="text-center">
              <div className="text-4xl mb-3">📸</div>
              <h3 className="text-xl font-bold text-white mb-2">Photo Check</h3>
              <p className="text-green-100 text-sm">Take photos and detect objects using AI</p>
            </div>
          </a>
        </div>

        {/* Connection Status */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-gray-700">
          <h2 className="text-2xl font-semibold text-amber-300 mb-4 text-center">
            Connection Status
          </h2>
          <div className="text-center">
            <div className={`font-medium text-xl ${getStatusColor()}`}>
              Status: {getStatusText()}
            </div>
            {connectionStatus === 'error' && (
              <div className="mt-3 text-red-300 bg-red-900 bg-opacity-30 p-3 rounded-xl">
                Please check your Firebase configuration in src/lib/firebase.js
              </div>
            )}
          </div>
        </div>

        {/* Authentication Section */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-gray-700">
          <h2 className="text-2xl font-semibold text-blue-300 mb-4 text-center">Authentication</h2>
          <div className="flex flex-col lg:flex-row items-center justify-between space-y-4 lg:space-y-0">
            <div className="flex-1">
              {user ? (
                <div className="space-y-2">
                  <p className="text-green-400 font-medium text-lg">✓ Signed in</p>
                  <div className="bg-gray-800 bg-opacity-50 p-3 rounded-xl space-y-1">
                    <p className="text-gray-300">
                      {user.email && `Email: ${user.email}`}
                      {user.displayName && ` (${user.displayName})`}
                      {user.isAnonymous && 'Anonymous user'}
                    </p>
                    <p className="text-gray-400 text-sm">User ID: {user.uid}</p>
                    <p className="text-gray-400 text-sm">
                      Provider: {user.providerData.length > 0 ? user.providerData[0].providerId : 'anonymous'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-400 text-lg">Not signed in</p>
              )}
            </div>
            <div className="flex space-x-3">
              {user ? (
                <button
                  onClick={handleSignOut}
                  disabled={loading}
                  className="px-6 py-3 bg-red-500 bg-opacity-80 text-white rounded-xl hover:bg-red-600 hover:bg-opacity-90 disabled:opacity-50 transition-all duration-200 backdrop-blur-sm"
                >
                  {loading ? 'Signing out...' : 'Sign Out'}
                </button>
              ) : (
                <div className="flex space-x-3">
                  <button
                    onClick={handleAnonymousSignIn}
                    disabled={loading}
                    className="px-6 py-3 bg-blue-500 bg-opacity-80 text-white rounded-xl hover:bg-blue-600 hover:bg-opacity-90 disabled:opacity-50 transition-all duration-200 backdrop-blur-sm"
                  >
                    {loading ? 'Signing in...' : 'Sign In Anonymously'}
                  </button>
                  <a
                    href="/login"
                    className="inline-block px-6 py-3 bg-green-500 bg-opacity-80 text-white rounded-xl hover:bg-green-600 hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm"
                  >
                    Login Page
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Firestore Test Section */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-gray-700">
          <h2 className="text-2xl font-semibold text-green-300 mb-4 text-center">Firestore Test</h2>
          
          {/* Corvinus Test Data Button */}
          <div className="mb-6 text-center">
            <button
              onClick={addCorvinusTestData}
              disabled={loading || connectionStatus !== 'connected'}
              className="px-6 py-3 bg-purple-500 bg-opacity-80 text-white rounded-xl hover:bg-purple-600 hover:bg-opacity-90 disabled:opacity-50 transition-all duration-200 backdrop-blur-sm mr-4"
            >
              {loading ? 'Adding...' : 'Add Corvinus Test Data'}
            </button>
            <Link
              href="/corvinus/1"
              className="inline-block px-6 py-3 bg-amber-500 bg-opacity-80 text-white rounded-xl hover:bg-amber-600 hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm"
            >
              🏰 Visit Corvinus Page
            </Link>
          </div>
          
          <div className="flex flex-col lg:flex-row space-y-3 lg:space-y-0 lg:space-x-3 mb-6">
            <input
              type="text"
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              placeholder="Enter a test message"
              className="flex-1 px-4 py-3 bg-gray-800 bg-opacity-50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <button
              onClick={addTestDocument}
              disabled={loading || !testMessage.trim() || connectionStatus !== 'connected'}
              className="px-6 py-3 bg-green-500 bg-opacity-80 text-white rounded-xl hover:bg-green-600 hover:bg-opacity-90 disabled:opacity-50 transition-all duration-200 backdrop-blur-sm"
            >
              {loading ? 'Adding...' : 'Add Document'}
            </button>
          </div>
          
          {/* Documents List */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-300">Recent Documents (last 10):</h3>
            {documents.length === 0 ? (
              <p className="text-gray-400 italic text-center py-8">No documents yet. Add one above!</p>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {documents.map((doc) => (
                  <div key={doc.id} className="p-4 bg-gray-800 bg-opacity-50 border border-gray-600 rounded-xl">
                    <p className="font-medium text-white">{doc.message}</p>
                    <p className="text-sm text-gray-400 mt-1">
                      {doc.timestamp?.toDate?.()?.toLocaleString() || 'No timestamp'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-gray-700">
          <h2 className="text-2xl font-semibold text-yellow-300 mb-4 text-center">Authentication Info</h2>
          <div className="space-y-3 text-gray-300">
            <p className="text-center">This page uses the global authentication context from the main app.</p>
            <p>If you&apos;re not signed in, you can:</p>
            <ul className="list-disc list-inside ml-4 space-y-2">
              <li>Use the <strong className="text-green-400">Login Page</strong> button to sign in with email/password or Google</li>
              <li>Use the <strong className="text-blue-400">Sign In Anonymously</strong> button for anonymous access</li>
            </ul>
            <p className="text-center text-gray-400">The authentication state is shared across the entire application.</p>
          </div>
        </div>

        {/* Firebase Setup Instructions */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-gray-700">
          <h2 className="text-2xl font-semibold text-blue-300 mb-4 text-center">Firebase Setup Instructions</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-300">
            <li>Go to the Firebase Console and create a new project</li>
            <li>Enable Firestore Database and Authentication</li>
            <li>Copy your Firebase config and replace the placeholder values in <code className="bg-gray-800 bg-opacity-50 px-2 py-1 rounded text-amber-300">src/lib/firebase.js</code></li>
            <li>Enable Authentication providers (Email/Password, Google, Anonymous) in the Firebase Console</li>
            <li>Set up Firestore security rules for testing</li>
          </ol>
        </div>

        {/* Troubleshooting */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-gray-700">
          <h2 className="text-2xl font-semibold text-red-300 mb-4 text-center">Common Issues & Solutions</h2>
          <div className="space-y-4">
            <div className="bg-red-900 bg-opacity-30 p-4 rounded-xl border border-red-700">
              <h3 className="font-medium text-red-300 mb-2">Error: &quot;Missing or insufficient permissions&quot;</h3>
              <p className="text-red-200 mb-2">This means your Firestore security rules are blocking access.</p>
              <p className="text-gray-300 mb-2"><strong>Solution:</strong> Go to Firebase Console → Firestore Database → Rules and set:</p>
              <div className="bg-gray-900 bg-opacity-80 p-3 rounded-lg mt-2">
                <code className="text-green-400 text-sm block whitespace-pre">
                  {`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // WARNING: Only for testing!
    }
  }
}`}
                </code>
              </div>
              <p className="text-red-300 mt-2">⚠️ This rule allows all access - only use for testing!</p>
            </div>
            
            <div className="bg-orange-900 bg-opacity-30 p-4 rounded-xl border border-orange-700">
              <h3 className="font-medium text-orange-300 mb-2">Error: &quot;Permission denied&quot;</h3>
              <p className="text-orange-200">Make sure Anonymous Authentication is enabled in Firebase Console → Authentication → Sign-in method</p>
            </div>
            
            <div className="bg-purple-900 bg-opacity-30 p-4 rounded-xl border border-purple-700">
              <h3 className="font-medium text-purple-300 mb-2">Connection Issues</h3>
              <p className="text-purple-200">Check your Firebase project config in <code className="bg-gray-800 bg-opacity-50 px-2 py-1 rounded text-amber-300">src/lib/firebase.js</code></p>
              <p className="text-purple-200">Make sure your project ID matches: <code className="bg-gray-800 bg-opacity-50 px-2 py-1 rounded text-amber-300">castle-explorer-465509</code></p>
            </div>
          </div>
        </div>

        {/* POC Navigation */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-gray-700">
          <h2 className="text-2xl font-semibold text-green-300 mb-4 text-center">Other POCs</h2>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/photocheck"
              className="inline-block px-6 py-3 bg-purple-500 bg-opacity-80 text-white rounded-xl hover:bg-purple-600 hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm"
            >
              📸 Photo Check POC
            </Link>
            <Link
              href="/ar"
              className="inline-block px-6 py-3 bg-amber-500 bg-opacity-80 text-white rounded-xl hover:bg-amber-600 hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm"
            >
              🥽 AR POC
            </Link>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-blue-500 bg-opacity-80 text-white rounded-xl hover:bg-blue-600 hover:bg-opacity-90 transition-all duration-200 backdrop-blur-sm"
            >
              🏠 Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
