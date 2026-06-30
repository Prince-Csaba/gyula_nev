'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import { appDB } from '../../../lib/firebase-config';

const CAMPS_COLLECTION = 'camp_markers';

const defaultFactionByType = {
  ottoman: {
    hu: 'Oszman',
    en: 'Ottoman',
    de: 'Osmanisch'
  },
  'hungarian-western': {
    hu: 'Magyar / Nyugati',
    en: 'Hungarian / Western',
    de: 'Ungarisch / Westlich'
  }
};

const defaultStyleByType = {
  ottoman: {
    iconGlyph: '☪',
    fillColor: '#b45309',
    strokeColor: '#78350f'
  },
  'hungarian-western': {
    iconGlyph: '✠',
    fillColor: '#b91c1c',
    strokeColor: '#7f1d1d'
  }
};

function slugifyName(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function createEmptyCamp() {
  return {
    docId: '',
    name: '',
    campType: 'ottoman',
    iconGlyph: '☪',
    fillColor: '#b45309',
    strokeColor: '#78350f',
    sortOrder: 999,
    position: {
      lat: 47.64875,
      lng: 18.31949
    },
    faction: {
      hu: 'Oszman',
      en: 'Ottoman',
      de: 'Osmanisch'
    },
    description: {
      hu: 'GPS adat terepi frissitesre var.',
      en: 'GPS data waiting for field update.',
      de: 'GPS-Daten warten auf Feldaktualisierung.'
    }
  };
}

function normalizeCamp(campDoc) {
  const data = campDoc.data();
  const type = data.campType || 'hungarian-western';
  const style = defaultStyleByType[type] || defaultStyleByType['hungarian-western'];
  const faction = defaultFactionByType[type] || defaultFactionByType['hungarian-western'];

  return {
    docId: campDoc.id,
    name: data.name || campDoc.id,
    campType: type,
    iconGlyph: data.iconGlyph || style.iconGlyph,
    fillColor: data.fillColor || style.fillColor,
    strokeColor: data.strokeColor || style.strokeColor,
    sortOrder: Number.isFinite(data.sortOrder) ? data.sortOrder : 999,
    position: {
      lat: Number(data?.position?.lat) || 47.64875,
      lng: Number(data?.position?.lng) || 18.31949
    },
    faction: {
      hu: data?.faction?.hu || faction.hu,
      en: data?.faction?.en || faction.en,
      de: data?.faction?.de || faction.de
    },
    description: {
      hu: data?.description?.hu || 'Nincs leiras',
      en: data?.description?.en || 'No description',
      de: data?.description?.de || 'Keine Beschreibung'
    }
  };
}

export default function AdminCampsPage() {
  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState('');
  const [newCamp, setNewCamp] = useState(createEmptyCamp());

  const loadCamps = async () => {
    try {
      setLoading(true);
      const snap = await getDocs(collection(appDB, CAMPS_COLLECTION));
      const parsed = snap.docs
        .map(normalizeCamp)
        .sort((a, b) => {
          if (a.sortOrder !== b.sortOrder) {
            return a.sortOrder - b.sortOrder;
          }
          return a.name.localeCompare(b.name);
        });

      setCamps(parsed);
      setError('');
    } catch (loadError) {
      console.error(loadError);
      setError(loadError.message || 'Nem sikerult betolteni a taborokat.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCamps();
  }, []);

  const applyTypeDefaults = (campType, targetSetter) => {
    const style = defaultStyleByType[campType] || defaultStyleByType['hungarian-western'];
    const faction = defaultFactionByType[campType] || defaultFactionByType['hungarian-western'];

    targetSetter((prev) => ({
      ...prev,
      campType,
      iconGlyph: style.iconGlyph,
      fillColor: style.fillColor,
      strokeColor: style.strokeColor,
      faction
    }));
  };

  const updateCampField = (docId, updater) => {
    setCamps((prev) => prev.map((camp) => (camp.docId === docId ? updater(camp) : camp)));
  };

  const takeCurrentLocation = (onSuccess) => {
    if (!navigator.geolocation) {
      alert('A bongeszo nem tamogatja a geolokaciot.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        onSuccess(position.coords.latitude, position.coords.longitude);
      },
      (geoError) => {
        alert(`GPS hiba: ${geoError.message}`);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  const saveCamp = async (camp) => {
    if (!camp.name.trim()) {
      alert('A csapatnev kotelezo.');
      return;
    }

    setSavingId(camp.docId);

    try {
      const payload = {
        name: camp.name.trim(),
        campType: camp.campType,
        iconGlyph: camp.iconGlyph,
        fillColor: camp.fillColor,
        strokeColor: camp.strokeColor,
        sortOrder: Number(camp.sortOrder) || 999,
        position: {
          lat: Number(camp.position.lat),
          lng: Number(camp.position.lng)
        },
        faction: camp.faction,
        description: camp.description,
        updatedAt: new Date().toISOString()
      };

      await setDoc(doc(appDB, CAMPS_COLLECTION, camp.docId), payload, { merge: true });
      alert(`Mentve: ${camp.name}`);
    } catch (saveError) {
      console.error(saveError);
      alert(`Mentesi hiba: ${saveError.message}`);
    } finally {
      setSavingId('');
    }
  };

  const createCamp = async (event) => {
    event.preventDefault();

    if (!newCamp.name.trim()) {
      alert('A csapatnev kotelezo.');
      return;
    }

    const baseId = slugifyName(newCamp.name);
    const docId = `${baseId || 'camp'}-${Date.now().toString().slice(-6)}`;

    const campToSave = {
      ...newCamp,
      docId,
      sortOrder: Number(newCamp.sortOrder) || 999,
      name: newCamp.name.trim()
    };

    await saveCamp(campToSave);

    setNewCamp(createEmptyCamp());
    await loadCamps();
  };

  const removeCamp = async (camp) => {
    const confirmed = confirm(`Toroljuk ezt a taborhelyet?\n\n${camp.name}`);
    if (!confirmed) {
      return;
    }

    try {
      await deleteDoc(doc(appDB, CAMPS_COLLECTION, camp.docId));
      setCamps((prev) => prev.filter((row) => row.docId !== camp.docId));
    } catch (deleteError) {
      console.error(deleteError);
      alert(`Torlesi hiba: ${deleteError.message}`);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-6 px-4">
        <div className="text-center text-gray-700">Taborok betoltese...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Taborok Admin</h1>
            <p className="text-sm text-gray-600">GPS pontok gyors szerkesztese terepi hasznalatra</p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin" className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg">
              Dashboard
            </Link>
            <Link href="/hu/map" className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg" target="_blank">
              Terkep elozet
            </Link>
          </div>
        </div>
      </div>

      <form onSubmit={createCamp} className="bg-white shadow rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Uj tabor felvetele</h2>

        <div className="grid md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Csapatnev"
            value={newCamp.name}
            onChange={(event) => setNewCamp((prev) => ({ ...prev, name: event.target.value }))}
            className="border border-gray-300 rounded px-3 py-2"
          />
          <select
            value={newCamp.campType}
            onChange={(event) => applyTypeDefaults(event.target.value, setNewCamp)}
            className="border border-gray-300 rounded px-3 py-2"
          >
            <option value="ottoman">Oszman</option>
            <option value="hungarian-western">Magyar / Nyugati</option>
          </select>
          <input
            type="number"
            value={newCamp.sortOrder}
            onChange={(event) => setNewCamp((prev) => ({ ...prev, sortOrder: Number(event.target.value) }))}
            className="border border-gray-300 rounded px-3 py-2"
            placeholder="Sorrend"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          <input
            type="number"
            step="0.0000001"
            value={newCamp.position.lat}
            onChange={(event) => setNewCamp((prev) => ({
              ...prev,
              position: {
                ...prev.position,
                lat: Number(event.target.value)
              }
            }))}
            className="border border-gray-300 rounded px-3 py-2"
            placeholder="Latitude"
          />
          <input
            type="number"
            step="0.0000001"
            value={newCamp.position.lng}
            onChange={(event) => setNewCamp((prev) => ({
              ...prev,
              position: {
                ...prev.position,
                lng: Number(event.target.value)
              }
            }))}
            className="border border-gray-300 rounded px-3 py-2"
            placeholder="Longitude"
          />
          <button
            type="button"
            onClick={() => takeCurrentLocation((lat, lng) => {
              setNewCamp((prev) => ({
                ...prev,
                position: { lat, lng }
              }));
            })}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded px-3 py-2"
          >
            Take My Location
          </button>
        </div>

        <button type="submit" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg">
          Uj tabor mentese
        </button>
      </form>

      {error ? (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-4">{error}</div>
      ) : null}

      <div className="space-y-3">
        {camps.map((camp) => (
          <div key={camp.docId} className="bg-white shadow rounded-lg p-4 space-y-3">
            <div className="grid md:grid-cols-6 gap-3 items-center">
              <input
                type="text"
                value={camp.name}
                onChange={(event) => updateCampField(camp.docId, (prev) => ({ ...prev, name: event.target.value }))}
                className="md:col-span-2 border border-gray-300 rounded px-3 py-2"
              />
              <select
                value={camp.campType}
                onChange={(event) => {
                  const campType = event.target.value;
                  const style = defaultStyleByType[campType] || defaultStyleByType['hungarian-western'];
                  const faction = defaultFactionByType[campType] || defaultFactionByType['hungarian-western'];
                  updateCampField(camp.docId, (prev) => ({
                    ...prev,
                    campType,
                    iconGlyph: style.iconGlyph,
                    fillColor: style.fillColor,
                    strokeColor: style.strokeColor,
                    faction
                  }));
                }}
                className="border border-gray-300 rounded px-3 py-2"
              >
                <option value="ottoman">Oszman</option>
                <option value="hungarian-western">Magyar / Nyugati</option>
              </select>
              <input
                type="number"
                value={camp.sortOrder}
                onChange={(event) => updateCampField(camp.docId, (prev) => ({ ...prev, sortOrder: Number(event.target.value) }))}
                className="border border-gray-300 rounded px-3 py-2"
              />
              <div className="flex gap-2 md:col-span-2">
                <button
                  type="button"
                  onClick={() => saveCamp(camp)}
                  className="bg-green-600 hover:bg-green-700 text-white rounded px-3 py-2"
                  disabled={savingId === camp.docId}
                >
                  {savingId === camp.docId ? 'Mentes...' : 'Mentes'}
                </button>
                <button
                  type="button"
                  onClick={() => removeCamp(camp)}
                  className="bg-red-600 hover:bg-red-700 text-white rounded px-3 py-2"
                >
                  Torles
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-5 gap-3">
              <input
                type="number"
                step="0.0000001"
                value={camp.position.lat}
                onChange={(event) => updateCampField(camp.docId, (prev) => ({
                  ...prev,
                  position: {
                    ...prev.position,
                    lat: Number(event.target.value)
                  }
                }))}
                className="border border-gray-300 rounded px-3 py-2"
              />
              <input
                type="number"
                step="0.0000001"
                value={camp.position.lng}
                onChange={(event) => updateCampField(camp.docId, (prev) => ({
                  ...prev,
                  position: {
                    ...prev.position,
                    lng: Number(event.target.value)
                  }
                }))}
                className="border border-gray-300 rounded px-3 py-2"
              />
              <input
                type="text"
                value={camp.iconGlyph}
                onChange={(event) => updateCampField(camp.docId, (prev) => ({ ...prev, iconGlyph: event.target.value }))}
                className="border border-gray-300 rounded px-3 py-2"
                maxLength={2}
              />
              <input
                type="color"
                value={camp.fillColor}
                onChange={(event) => updateCampField(camp.docId, (prev) => ({ ...prev, fillColor: event.target.value }))}
                className="border border-gray-300 rounded px-1 py-1 h-10"
              />
              <button
                type="button"
                onClick={() => takeCurrentLocation((lat, lng) => {
                  updateCampField(camp.docId, (prev) => ({
                    ...prev,
                    position: { lat, lng }
                  }));
                })}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded px-3 py-2"
              >
                Take My Location
              </button>
            </div>

            <div className="text-xs text-gray-500">Firestore docId: {camp.docId}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
