'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { appDB } from '../../lib/firebase-config';
import Link from 'next/link';

export default function AdminHomePage() {
  const [stats, setStats] = useState({
    programs: 0,
    locations: 0,
    programsByDay: {
      friday: 0,
      saturday: 0,
      sunday: 0
    },
    programsByCategory: {
      combat: 0,
      culture: 0,
      family: 0,
      'military-tech': 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        
        // Fetch programs
        const programsSnapshot = await getDocs(collection(appDB, 'programs'));
        const programsData = programsSnapshot.docs.map(doc => doc.data());
        
        // Fetch locations
        const locationsSnapshot = await getDocs(collection(appDB, 'locations'));
        const locationsCount = locationsSnapshot.docs.length;
        
        // Calculate statistics
        const dayStats = { friday: 0, saturday: 0, sunday: 0 };
        const categoryStats = { combat: 0, culture: 0, family: 0, 'military-tech': 0 };
        
        programsData.forEach(program => {
          if (program.day && dayStats.hasOwnProperty(program.day)) {
            dayStats[program.day]++;
          }
          if (program.category && categoryStats.hasOwnProperty(program.category)) {
            categoryStats[program.category]++;
          }
        });
        
        setStats({
          programs: programsData.length,
          locations: locationsCount,
          programsByDay: dayStats,
          programsByCategory: categoryStats
        });
        
        setError(null);
      } catch (err) {
        console.error('Error fetching stats:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'combat': return '⚔️';
      case 'culture': return '🎻';
      case 'family': return '🧸';
      case 'military-tech': return '🛡️';
      default: return '📅';
    }
  };

  const getCategoryName = (category) => {
    switch(category) {
      case 'combat': return 'Harc';
      case 'culture': return 'Kultúra';
      case 'family': return 'Család';
      case 'military-tech': return 'Katonai technika';
      default: return category;
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-6 px-4">
        <div className="text-center">
          <div className="text-xl font-semibold text-gray-900 mb-2">Statisztikák betöltése...</div>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto py-6 px-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <div className="text-red-800 font-semibold mb-2">Hiba történt</div>
          <div className="text-red-600">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 px-4">
      {/* Header */}
      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-6 py-4">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">🏰 Tatai Patara 2026</h1>
            <h2 className="text-xl font-semibold text-gray-700 mt-2">Adminisztrációs Panel</h2>
            <p className="text-gray-600 mt-1">Festival program és helyszín kezelés</p>
            <div className="text-sm text-gray-500 mt-2">
              📅 Június 6-8, 2026 | 📍 Tatai Vár
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Gyors Műveletek</h3>
        </div>
        <div className="p-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-4">
            <Link
              href="/admin/programs/new"
              className="bg-green-600 hover:bg-green-700 text-white p-4 rounded-lg text-center transition-colors duration-200 font-medium"
            >
              <div className="text-2xl mb-2">➕</div>
              <div>Új Program</div>
            </Link>
            <Link
              href="/admin/programs"
              className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-lg text-center transition-colors duration-200 font-medium"
            >
              <div className="text-2xl mb-2">📅</div>
              <div>Programok Kezelése</div>
            </Link>
            <Link
              href="/admin/characters"
              className="bg-orange-600 hover:bg-orange-700 text-white p-4 rounded-lg text-center transition-colors duration-200 font-medium"
            >
              <div className="text-2xl mb-2">👥</div>
              <div>Karakterek Kezelése</div>
            </Link>
            <Link
              href="/admin/locations"
              className="bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-lg text-center transition-colors duration-200 font-medium"
            >
              <div className="text-2xl mb-2">📍</div>
              <div>Helyszínek</div>
            </Link>
            <Link
              href="/admin/camps"
              className="bg-amber-600 hover:bg-amber-700 text-white p-4 rounded-lg text-center transition-colors duration-200 font-medium"
            >
              <div className="text-2xl mb-2">⛺</div>
              <div>Táborok</div>
            </Link>
            <Link
              href="/hu/programs"
              className="bg-gray-600 hover:bg-gray-700 text-white p-4 rounded-lg text-center transition-colors duration-200 font-medium"
            >
              <div className="text-2xl mb-2">👁️</div>
              <div>Előnézet</div>
            </Link>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Overview Stats */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Áttekintés</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">{stats.programs}</div>
                <div className="text-sm text-blue-800 font-medium">Összesen Program</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-3xl font-bold text-purple-600">{stats.locations}</div>
                <div className="text-sm text-purple-800 font-medium">Helyszín</div>
              </div>
            </div>
          </div>
        </div>

        {/* Programs by Day */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Programok Napok Szerint</h3>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                <div className="font-medium text-green-800">📅 Péntek (Június 6.)</div>
                <div className="text-xl font-bold text-green-600">{stats.programsByDay.friday}</div>
              </div>
              <div className="flex items-center justify-between p-2 bg-blue-50 rounded">
                <div className="font-medium text-blue-800">📅 Szombat (Június 7.)</div>
                <div className="text-xl font-bold text-blue-600">{stats.programsByDay.saturday}</div>
              </div>
              <div className="flex items-center justify-between p-2 bg-orange-50 rounded">
                <div className="font-medium text-orange-800">📅 Vasárnap (Június 8.)</div>
                <div className="text-xl font-bold text-orange-600">{stats.programsByDay.sunday}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Programs by Category */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Programok Kategóriák Szerint</h3>
        </div>
        <div className="p-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(stats.programsByCategory).map(([category, count]) => (
              <div key={category} className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl mb-2">{getCategoryIcon(category)}</div>
                <div className="text-2xl font-bold text-gray-900">{count}</div>
                <div className="text-sm text-gray-600 font-medium">{getCategoryName(category)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="mt-6 bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Hasznos Linkek</h3>
        </div>
        <div className="p-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link
              href="/hu"
              className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <span className="text-xl mr-3">🏠</span>
              <div>
                <div className="font-medium">Főoldal</div>
                <div className="text-sm text-gray-600">Magyar verzió</div>
              </div>
            </Link>
            <Link
              href="/hu/programs"
              className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <span className="text-xl mr-3">📅</span>
              <div>
                <div className="font-medium">Program Lista</div>
                <div className="text-sm text-gray-600">Látogató nézet</div>
              </div>
            </Link>
            <Link
              href="/hu/map"
              className="flex items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <span className="text-xl mr-3">🗺️</span>
              <div>
                <div className="font-medium">Térkép</div>
                <div className="text-sm text-gray-600">Helyszínek</div>
              </div>
            </Link>
          </div>
        </div>
      </div>
      </div>
  );
}