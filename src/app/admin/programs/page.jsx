'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { appDB } from '../../../lib/firebase-config';
import Link from 'next/link';
import AdminNavbar from '../../../components/AdminNavbar';

export default function AdminProgramsPage() {
  const [programs, setPrograms] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDay, setSelectedDay] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Fetch programs and locations
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch programs
        const programsSnapshot = await getDocs(collection(appDB, 'programs'));
        const programsData = programsSnapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        }));

        // Sort programs by date and time
        programsData.sort((a, b) => {
          const dateA = new Date(a.date || '2026-06-06');
          const dateB = new Date(b.date || '2026-06-06');
          if (dateA.getTime() !== dateB.getTime()) {
            return dateA.getTime() - dateB.getTime();
          }
          const timeA = a.startTime || '00:00';
          const timeB = b.startTime || '00:00';
          return timeA.localeCompare(timeB);
        });

        // Fetch locations
        const locationsSnapshot = await getDocs(collection(appDB, 'locations'));
        const locationsData = locationsSnapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        }));

        setPrograms(programsData);
        setLocations(locationsData);
        setError(null);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle delete program
  const handleDelete = async (programId, programTitle) => {
    if (!confirm(`Biztos, hogy törölni szeretnéd ezt a programot: "${programTitle}"?`)) {
      return;
    }

    try {
      await deleteDoc(doc(appDB, 'programs', programId));
      setPrograms(programs.filter(p => p.id !== programId));
      alert('Program sikeresen törölve!');
    } catch (err) {
      console.error('Error deleting program:', err);
      alert('Hiba történt a törlés során: ' + err.message);
    }
  };

  // Filter programs
  const filteredPrograms = programs.filter(program => {
    const dayMatch = selectedDay === 'all' || program.day === selectedDay;
    const categoryMatch = selectedCategory === 'all' || program.category === selectedCategory;
    return dayMatch && categoryMatch;
  });

  // Get location name
  const getLocationName = (locationId) => {
    if (!locationId) return 'Nincs helyszín';
    const location = locations.find(l => l.id === locationId);
    return location?.name?.hu || locationId;
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    switch(category) {
      case 'combat': return '⚔️';
      case 'culture': return '🎻';
      case 'family': return '🧸';
      case 'military-tech': return '🛡️';
      default: return '📅';
    }
  };

  if (loading) {
    return (
      <>
        <AdminNavbar />
        <div className="max-w-7xl mx-auto py-6 px-4">
          <div className="text-center">
            <div className="text-xl font-semibold text-gray-900 mb-2">Programok betöltése...</div>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <AdminNavbar />
        <div className="max-w-7xl mx-auto py-6 px-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <div className="text-red-800 font-semibold mb-2">Hiba történt</div>
            <div className="text-red-600">{error}</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminNavbar />
      <div className="max-w-7xl mx-auto py-6 px-4">
      {/* Header */}
      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Program Adminisztráció</h1>
              <p className="text-gray-600 mt-1">Tatai Patara 2026 programok kezelése</p>
            </div>
            <Link
              href="/admin/programs/new"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
            >
              ➕ Új Program
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="px-6 py-4">
          <div className="flex flex-wrap gap-4">
            {/* Day Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nap</label>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Minden nap</option>
                <option value="friday">Péntek (Jún. 6)</option>
                <option value="saturday">Szombat (Jún. 7)</option>
                <option value="sunday">Vasárnap (Jún. 8)</option>
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kategória</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Minden kategória</option>
                <option value="combat">⚔️ Harc</option>
                <option value="culture">🎻 Kultúra</option>
                <option value="family">🧸 Család</option>
                <option value="military-tech">🛡️ Katonai technika</option>
              </select>
            </div>

            <div className="flex-1"></div>

            {/* Stats */}
            <div className="text-sm text-gray-600">
              <span className="font-medium">{filteredPrograms.length}</span> program 
              ({programs.length} összesen)
            </div>
          </div>
        </div>
      </div>

      {/* Programs List */}
      {filteredPrograms.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-8 text-center">
          <div className="text-gray-500 text-lg">📭 Nincsenek programok</div>
          <p className="text-gray-400 mt-2">Hozz létre az első programot!</p>
          <Link
            href="/admin/programs/new"
            className="inline-block mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
          >
            ➕ Új Program Létrehozása
          </Link>
        </div>
      ) : (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Program
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Időpont
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Kategória
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Helyszín
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Műveletek
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPrograms.map((program) => (
                  <tr key={program.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {program.title?.hu || 'Névtelen program'}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {program.description?.hu || 'Nincs leírás'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        <div className="font-medium">
                          {program.day === 'friday' ? 'Péntek' : 
                           program.day === 'saturday' ? 'Szombat' : 
                           program.day === 'sunday' ? 'Vasárnap' : program.day}
                        </div>
                        <div className="text-gray-500">
                          {program.startTime || '00:00'} - {program.endTime || '00:00'}
                        </div>
                        <div className="text-xs text-gray-400">
                          {program.date || '2026-06-06'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {getCategoryIcon(program.category)} {program.category || 'general'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {getLocationName(program.locationId)}
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/programs/${program.id}`}
                          className="text-blue-600 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded text-sm transition-colors duration-200"
                        >
                          ✏️ Szerkesztés
                        </Link>
                        <button
                          onClick={() => handleDelete(program.id, program.title?.hu || 'Névtelen program')}
                          className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1 rounded text-sm transition-colors duration-200"
                        >
                          🗑️ Törlés
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-6 bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Gyors műveletek</h3>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/admin/programs/new"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium"
          >
            ➕ Új Program
          </Link>
          <Link
            href="/admin/locations"
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium"
          >
            📍 Helyszínek Kezelése
          </Link>
          <Link
            href="/hu/programs"
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium"
          >
            👁️ Programok Megtekintése
          </Link>
        </div>
      </div>
      </div>
    </>
  );
}