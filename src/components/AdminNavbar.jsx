'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../contexts/CentralAuthContext';

export default function AdminNavbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isActive = (path) => {
    if (path === '/admin' && pathname === '/admin') return true;
    if (path !== '/admin' && pathname.startsWith(path)) return true;
    return false;
  };

  const navLinks = [
    {
      href: '/admin',
      label: '🏠 Dashboard',
      icon: '🏠'
    },
    {
      href: '/admin/programs',
      label: '📅 Programs',
      icon: '📅'
    },
    {
      href: '/admin/locations', 
      label: '📍 Locations',
      icon: '📍'
    },
    {
      href: '/admin/camps',
      label: '⛺ Camps',
      icon: '⛺'
    },
    {
      href: '/admin/characters',
      label: '👥 Characters',
      icon: '👥',
      disabled: true // Future feature
    }
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Left side - Logo and main nav */}
          <div className="flex items-center space-x-8">
            {/* App title */}
            <div className="flex items-center space-x-3">
              <Link href="/hu" className="text-xl font-bold text-gray-900 hover:text-blue-600">
                🏰 Tatai Patara
              </Link>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                ADMIN
              </span>
            </div>
            
            {/* Navigation links */}
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.disabled ? '#' : link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    link.disabled
                      ? 'text-gray-400 cursor-not-allowed'
                      : isActive(link.href)
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                  onClick={link.disabled ? (e) => e.preventDefault() : undefined}
                >
                  <span className="hidden sm:inline">{link.label}</span>
                  <span className="sm:hidden">{link.icon}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Right side - User info and actions */}
          <div className="flex items-center space-x-4">
            
            {/* Quick Actions */}
            <div className="hidden lg:flex items-center space-x-2">
              <Link
                href="/admin/programs/new"
                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded text-sm font-medium transition-colors"
              >
                ➕ New Program
              </Link>
              <Link
                href="/hu/programs"
                className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1.5 rounded text-sm font-medium transition-colors"
                target="_blank"
              >
                👁️ Preview
              </Link>
            </div>

            {/* User info */}
            {user && (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-700">
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt={user.displayName || 'User'}
                      className="w-7 h-7 rounded-full"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold text-xs">
                      {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                    </div>
                  )}
                  <span className="hidden md:inline font-medium">
                    {user.displayName?.split(' ')[0] || 'Admin'}
                  </span>
                </div>
                
                <button
                  onClick={logout}
                  className="text-gray-500 hover:text-gray-700 p-1.5 rounded-md transition-colors"
                  title="Sign Out"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Mobile navigation */}
        <div className="md:hidden pb-3">
          <div className="flex space-x-1 overflow-x-auto">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.disabled ? '#' : link.href}
                className={`px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                  link.disabled
                    ? 'text-gray-400 cursor-not-allowed'
                    : isActive(link.href)
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
                onClick={link.disabled ? (e) => e.preventDefault() : undefined}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}