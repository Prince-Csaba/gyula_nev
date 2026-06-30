'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc, updateDoc } from 'firebase/firestore';
import { appDB } from '../../../../lib/firebase-config';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use } from 'react';
import AdminNavbar from '../../../../components/AdminNavbar';

export default function EditProgramPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    title: {
      hu: '',
      en: '',
      de: ''
    },
    description: {
      hu: '',
      en: '',
      de: ''
    },
    day: 'friday',
    date: '2026-06-06',
    startTime: '',
    endTime: '',
    category: 'combat',
    locationId: ''
  });

  // Fetch program data and locations
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch program data
        const programDoc = await getDoc(doc(appDB, 'programs', id));
        if (!programDoc.exists()) {
          setError('Program nem található');
          return;
        }
        
        const programData = programDoc.data();
        setFormData({
          title: programData.title || { hu: '', en: '', de: '' },
          description: programData.description || { hu: '', en: '', de: '' },
          day: programData.day || 'friday',
          date: programData.date || '2026-06-06',
          startTime: programData.startTime || '',
          endTime: programData.endTime || '',
          category: programData.category || 'combat',
          locationId: programData.locationId || ''
        });

        // Fetch locations
        const locationsSnapshot = await getDocs(collection(appDB, 'locations'));
        const locationsData = locationsSnapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        }));
        setLocations(locationsData);
        
        setError(null);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Hiba történt az adatok betöltése során: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      // Handle nested objects (title.hu, description.en, etc.)
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.hu) {
      alert('A magyar cím megadása kötelező!');
      return;
    }
    
    if (!formData.startTime || !formData.endTime) {
      alert('Kezdés és befejezés ideje kötelező!');
      return;
    }

    if (!formData.locationId) {
      alert('Helyszín kiválasztása kötelező!');
      return;
    }

    try {
      setSaving(true);
      
      // Update program document
      await updateDoc(doc(appDB, 'programs', id), formData);
      
      alert('Program sikeresen frissítve!');
      router.push('/admin/programs');
    } catch (err) {
      console.error('Error updating program:', err);
      alert('Hiba történt a program frissítése során: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Set date based on selected day
  const handleDayChange = (day) => {
    let date = '2026-06-06'; // Friday
    if (day === 'saturday') date = '2026-06-07';
    if (day === 'sunday') date = '2026-06-08';
    
    setFormData(prev => ({ ...prev, day, date }));
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-6 px-4">
        <div className="text-center">
          <div className="text-xl font-semibold text-gray-900 mb-2">Program betöltése...</div>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto py-6 px-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <div className="text-red-800 font-semibold mb-2">Hiba történt</div>
          <div className="text-red-600 mb-4">{error}</div>
          <Link
            href="/admin/programs"
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium"
          >
            ← Vissza a programokhoz
          </Link>
        </div>
      </div>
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
              <h1 className="text-2xl font-bold text-gray-900">Program Szerkesztése</h1>
              <p className="text-gray-600 mt-1">
                {formData.title.hu || 'Névtelen program'} - Módosítások
              </p>
            </div>
            <Link
              href="/admin/programs"
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium"
            >
              ← Vissza
            </Link>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg">
        <div className="px-6 py-4">
          {/* Title Section */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Program Címe</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Magyar cím <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title.hu"
                  value={formData.title.hu}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Várai kapu ostroma"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Angol cím</label>
                <input
                  type="text"
                  name="title.en"
                  value={formData.title.en}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Castle Gate Siege"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Német cím</label>
                <input
                  type="text"
                  name="title.de"
                  value={formData.title.de}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Burgtor Belagerung"
                />
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Leírás</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Magyar leírás</label>
                <textarea
                  name="description.hu"
                  value={formData.description.hu}
                  onChange={handleChange}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="A program részletes leírása..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Angol leírás</label>
                <textarea
                  name="description.en"
                  value={formData.description.en}
                  onChange={handleChange}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Detailed program description..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Német leírás</label>
                <textarea
                  name="description.de"
                  value={formData.description.de}
                  onChange={handleChange}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Detaillierte Programmbeschreibung..."
                />
              </div>
            </div>
          </div>

          {/* Schedule Section */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Időpont</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nap <span className="text-red-500">*</span>
                </label>
                <select
                  name="day"
                  value={formData.day}
                  onChange={(e) => handleDayChange(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="friday">Péntek (Június 6.)</option>
                  <option value="saturday">Szombat (Június 7.)</option>
                  <option value="sunday">Vasárnap (Június 8.)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dátum</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kezdés <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Befejezés <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Category and Location Section */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Kategória és Helyszín</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kategória <span className="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="combat">⚔️ Harc</option>
                  <option value="culture">🎻 Kultúra</option>
                  <option value="family">🧸 Család</option>
                  <option value="military-tech">🛡️ Katonai technika</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Helyszín <span className="text-red-500">*</span>
                </label>
                <select
                  name="locationId"
                  value={formData.locationId}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Válassz helyszínt...</option>
                  {locations.map(location => (
                    <option key={location.id} value={location.id}>
                      {location.name?.hu || location.id}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
          <div className="flex items-center justify-end gap-4">
            <Link
              href="/admin/programs"
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 font-medium"
            >
              Mégse
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-md font-medium transition-colors duration-200"
            >
              {saving ? 'Mentés...' : '💾 Változások Mentése'}
            </button>
          </div>
        </div>
      </form>
      </div>
    </>
  );
}