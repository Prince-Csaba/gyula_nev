'use client';

import { useState } from 'react';
import { useAuth } from '../../../contexts/CentralAuthContext';
import { doc, setDoc } from 'firebase/firestore';
import { centralDB } from '../../../lib/firebase-config';
import Link from 'next/link';
import AdminNavbar from '../../../components/AdminNavbar';

export default function MakeAdminPage() {
  const { user, userProfile, loading } = useAuth();
  const [updating, setUpdating] = useState(false);
  const [result, setResult] = useState('');

  const makeAdmin = async () => {
    if (!user || !userProfile) {
      alert('Please sign in first!');
      return;
    }

    try {
      setUpdating(true);
      setResult('🔄 Updating permissions...');

      const userRef = doc(centralDB, 'users', user.uid);
      
      // Option 1: Make admin for this specific app
      await setDoc(userRef, {
        appPermissions: {
          ...userProfile.appPermissions,
          'tatai-patara-2026': {
            hasAccess: true,
            isAdmin: true,  // Grant admin privileges
            grantedAt: new Date(),
            appName: 'Tatai Patara 2026'
          }
        }
      }, { merge: true });

      setResult('✅ Successfully granted admin privileges! Please refresh the page.');
      
      setTimeout(() => {
        window.location.reload(); // Reload to update auth context
      }, 2000);
      
    } catch (error) {
      console.error('Error making admin:', error);
      setResult(`❌ Error: ${error.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const makeSuperAdmin = async () => {
    if (!user || !userProfile) {
      alert('Please sign in first!');
      return;
    }

    try {
      setUpdating(true);
      setResult('🔄 Updating to super admin...');

      const userRef = doc(centralDB, 'users', user.uid);
      
      // Option 2: Make super admin (admin for ALL apps)
      await setDoc(userRef, {
        role: 'super_admin',
        appPermissions: {
          ...userProfile.appPermissions,
          'tatai-patara-2026': {
            hasAccess: true,
            isAdmin: true,
            grantedAt: new Date(),
            appName: 'Tatai Patara 2026'
          }
        }
      }, { merge: true });

      setResult('✅ Successfully granted SUPER ADMIN privileges! Please refresh the page.');
      
      setTimeout(() => {
        window.location.reload(); // Reload to update auth context
      }, 2000);
      
    } catch (error) {
      console.error('Error making super admin:', error);
      setResult(`❌ Error: ${error.message}`);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <>
        <AdminNavbar />
        <div className="max-w-4xl mx-auto py-6 px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <div className="text-gray-600">Loading...</div>
          </div>
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <AdminNavbar />
        <div className="max-w-4xl mx-auto py-6 px-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
            <div className="text-yellow-800 font-semibold mb-2">Authentication Required</div>
            <div className="text-yellow-600 mb-4">Please sign in first to grant admin privileges</div>
            <Link
              href="/admin/test-firebase"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
            >
              Go to Sign In
            </Link>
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
              <h1 className="text-2xl font-bold text-gray-900">🔑 Grant Admin Privileges</h1>
              <p className="text-gray-600 mt-1">Make yourself admin for the Tatai Patara app</p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/admin/test-firebase"
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium"
              >
                ← Test Page
              </Link>
              <Link
                href="/admin"
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium"
              >
                Admin Panel
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Current Status */}
      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Current Status</h2>
        </div>
        <div className="p-6">
          <div className="flex items-center space-x-4 mb-4">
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
            <div className="p-3 bg-gray-50 rounded">
              <div className="text-sm text-gray-700 font-medium">Current Role</div>
              <div className="text-lg font-bold text-gray-900">
                {userProfile?.role || 'user'}
              </div>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <div className="text-sm text-gray-700 font-medium">App Access</div>
              <div className="text-lg font-bold text-gray-900">
                {userProfile?.appPermissions?.['tatai-patara-2026']?.hasAccess ? '✅ Granted' : '❌ None'}
              </div>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <div className="text-sm text-gray-700 font-medium">Admin Status</div>
              <div className="text-lg font-bold text-gray-900">
                {userProfile?.appPermissions?.['tatai-patara-2026']?.isAdmin ? '✅ Admin' : '❌ User'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Grant Privileges</h2>
        </div>
        <div className="p-6 space-y-6">
          
          {/* Option 1: App Admin */}
          <div className="border border-blue-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-md font-semibold text-blue-900 mb-2">🏰 Tatai Patara Admin</h3>
                <p className="text-gray-600 text-sm mb-4">
                  Admin privileges for this specific app only. You can manage programs, locations, and users for Tatai Patara 2026.
                </p>
                <ul className="text-sm text-gray-500 space-y-1">
                  <li>• ✅ Manage festival programs</li>
                  <li>• ✅ Edit locations</li>
                  <li>• ✅ View admin dashboard</li>
                  <li>• ❌ Cannot manage other future apps</li>
                </ul>
              </div>
              <button
                onClick={makeAdmin}
                disabled={updating}
                className="ml-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-lg font-medium flex-shrink-0"
              >
                {updating ? 'Updating...' : 'Make Admin'}
              </button>
            </div>
          </div>

          {/* Option 2: Super Admin */}
          <div className="border border-purple-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-md font-semibold text-purple-900 mb-2">👑 Super Admin</h3>
                <p className="text-gray-600 text-sm mb-4">
                  Full admin privileges across ALL your apps (current and future). Recommended for app creators.
                </p>
                <ul className="text-sm text-gray-500 space-y-1">
                  <li>• ✅ Admin for ALL apps</li>
                  <li>• ✅ User management across apps</li>
                  <li>• ✅ Cross-app analytics</li>
                  <li>• ✅ Grant/revoke permissions</li>
                </ul>
              </div>
              <button
                onClick={makeSuperAdmin}
                disabled={updating}
                className="ml-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-6 py-2 rounded-lg font-medium flex-shrink-0"
              >
                {updating ? 'Updating...' : 'Make Super Admin'}
              </button>
            </div>
          </div>

          {/* Result */}
          {result && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="font-medium text-gray-900">Result:</div>
              <div className="text-gray-700 mt-1">{result}</div>
            </div>
          )}
        </div>
      </div>
      </div>
    </>
  );
}