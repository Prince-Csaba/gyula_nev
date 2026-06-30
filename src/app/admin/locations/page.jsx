'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, deleteDoc, doc, addDoc } from 'firebase/firestore';
import { appDB } from '../../../lib/firebase-config';
import Link from 'next/link';
import AdminNavbar from '../../../components/AdminNavbar';

export default function AdminLocationsPage() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLocation, setNewLocation] = useState({
    name: { hu: '', en: '', de: '' },
    description: { hu: '', en: '', de: '' },
    coordinates: { lat: 47.7606, lng: 18.3996 }, // Tatai Vár coordinates
    capacity: 50
  });
  const [saving, setSaving] = useState(false);

  // Fetch locations
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        setLoading(true);
        const locationsSnapshot = await getDocs(collection(appDB, 'locations'));
        const locationsData = locationsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Sort locations alphabetically by Hungarian name
        locationsData.sort((a, b) => 
          (a.name?.hu || '').localeCompare(b.name?.hu || '')
        );
        
        setLocations(locationsData);
        setError(null);
      } catch (err) {
        console.error('Error fetching locations:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();
  }, []);

  // Handle delete location
  const handleDelete = async (locationId, locationName) => {
    if (!confirm(`Biztos, hogy törölni szeretnéd ezt a helyszínt: "${locationName}"?`)) {
      return;
    }

    try {
      await deleteDoc(doc(appDB, 'locations', locationId));
      setLocations(locations.filter(l => l.id !== locationId));
      alert('Helyszín sikeresen törölve!');
    } catch (err) {
      console.error('Error deleting location:', err);
      alert('Hiba történt a törlés során: ' + err.message);
    }
  };

  // Handle add new location
  const handleAddLocation = async (e) => {
    e.preventDefault();
    
    if (!newLocation.name.hu) {
      alert('A magyar név megadása kötelező!');
      return;
    }

    try {
      setSaving(true);
      
      const docRef = await addDoc(collection(appDB, 'locations'), {
        ...newLocation,
        createdAt: new Date().toISOString()
      });
      
      const addedLocation = {
        id: docRef.id,
        ...newLocation,
        createdAt: new Date().toISOString()
      };
      
      setLocations([...locations, addedLocation].sort((a, b) => 
        (a.name?.hu || '').localeCompare(b.name?.hu || '')
      ));
      
      // Reset form
      setNewLocation({
        name: { hu: '', en: '', de: '' },
        description: { hu: '', en: '', de: '' },
        coordinates: { lat: 47.7606, lng: 18.3996 },
        capacity: 50
      });
      setShowAddForm(false);
      
      alert('Helyszín sikeresen hozzáadva!');
    } catch (err) {
      console.error('Error adding location:', err);
      alert('Hiba történt a helyszín hozzáadása során: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      // Handle nested objects (name.hu, description.en, etc.)
      const [parent, child] = name.split('.');
      if (parent === 'coordinates') {
        setNewLocation(prev => ({
          ...prev,
          coordinates: {
            ...prev.coordinates,
            [child]: parseFloat(value)
          }
        }));
      } else {
        setNewLocation(prev => ({
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: value
          }
        }));
      }
    } else {
      setNewLocation(prev => ({ 
        ...prev, 
        [name]: name === 'capacity' ? parseInt(value) : value 
      }));
    }
  };

  if (loading) {
    return (
      <>
        <AdminNavbar />
        <div className="max-w-7xl mx-auto py-6 px-4">
          <div className="text-center">
            <div className="text-xl font-semibold text-gray-900 mb-2">Helyszínek betöltése...</div>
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
              <h1 className="text-2xl font-bold text-gray-900">Helyszínek Kezelése</h1>
              <p className="text-gray-600 mt-1">Tatai Patara 2026 helyszínek adminisztrációja</p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/admin/programs"
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium"
              >
                ← Programok
              </Link>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
              >
                ➕ {showAddForm ? 'Mégse' : 'Új Helyszín'}
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4">
          <div className="text-sm text-gray-600">
            <span className="font-medium">{locations.length}</span> helyszín összesen
          </div>
        </div>
      </div>

      {/* Add Location Form */}
      {showAddForm && (
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Új Helyszín Hozzáadása</h2>
          </div>
          <form onSubmit={handleAddLocation} className="p-6 space-y-6">
            {/* Name Section */}
            <div>
              <h3 className="text-md font-semibold text-gray-900 mb-3">Helyszín Neve</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Magyar név <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name.hu"
                    value={newLocation.name.hu}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Várudvar"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Angol név</label>
                  <input
                    type="text"
                    name="name.en"
                    value={newLocation.name.en}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Castle Courtyard"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Német név</label>
                  <input
                    type="text"
                    name="name.de"
                    value={newLocation.name.de}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Burghof"
                  />
                </div>
              </div>
            </div>

            {/* Description Section */}
            <div>
              <h3 className="text-md font-semibold text-gray-900 mb-3">Leírás</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Magyar leírás</label>
                  <textarea
                    name="description.hu"
                    value={newLocation.description.hu}
                    onChange={handleChange}
                    rows={2}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="A helyszín részletes leírása..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Angol leírás</label>
                  <textarea
                    name="description.en"
                    value={newLocation.description.en}
                    onChange={handleChange}
                    rows={2}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Detailed location description..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Német leírás</label>
                  <textarea
                    name="description.de"
                    value={newLocation.description.de}
                    onChange={handleChange}
                    rows={2}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Detaillierte Standortbeschreibung..."
                  />
                </div>
              </div>
            </div>

            {/* Coordinates and Capacity */}
            <div>
              <h3 className="text-md font-semibold text-gray-900 mb-3">Technikai Adatok</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Szélesség</label>
                  <input
                    type="number"
                    step="0.000001"
                    name="coordinates.lat"
                    value={newLocation.coordinates.lat}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hosszúság</label>
                  <input
                    type="number"
                    step="0.000001"
                    name="coordinates.lng"
                    value={newLocation.coordinates.lng}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kapacitás (fő)</label>
                  <input
                    type="number"
                    name="capacity"
                    value={newLocation.capacity}
                    onChange={handleChange}
                    min="1"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Mégse
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-md font-medium"
              >
                {saving ? 'Mentés...' : '💾 Mentés'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Locations List */}
      {locations.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-8 text-center">
          <div className="text-gray-500 text-lg">📍 Nincsenek helyszínek</div>
          <p className="text-gray-400 mt-2">Hozz létre az első helyszínt!</p>
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-block mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
          >
            ➕ Első Helyszín Létrehozása
          </button>
        </div>
      ) : (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Helyszín
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Koordináták
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Kapacitás
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Műveletek
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {locations.map((location) => (
                  <tr key={location.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {location.name?.hu || 'Névtelen helyszín'}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {location.description?.hu || 'Nincs leírás'}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          EN: {location.name?.en || 'N/A'} | DE: {location.name?.de || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div>
                        Sz: {location.coordinates?.lat?.toFixed(6) || 'N/A'}
                      </div>
                      <div>
                        H: {location.coordinates?.lng?.toFixed(6) || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {location.capacity || 'N/A'} fő
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-medium">
                      <button
                        onClick={() => handleDelete(location.id, location.name?.hu || 'Névtelen helyszín')}
                        className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1 rounded text-sm"
                      >
                        🗑️ Törlés
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      </div>
    </>
  );
}