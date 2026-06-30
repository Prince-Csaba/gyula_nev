'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import StoryBox from '../subcomps/StoryBox';

export default function GpsPre({ data }) {
  const [locationPermission, setLocationPermission] = useState('prompt'); // 'granted', 'denied', 'prompt'
  const [currentLocation, setCurrentLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showLocationButton, setShowLocationButton] = useState(false);

  // Check if geolocation is supported
  const isGeolocationSupported = typeof window !== 'undefined' && 'geolocation' in navigator;

  useEffect(() => {
    if (isGeolocationSupported) {
      // Check current permission status
      if (navigator.permissions) {
        navigator.permissions.query({ name: 'geolocation' }).then((result) => {
          setLocationPermission(result.state);
          if (result.state === 'granted') {
            setShowLocationButton(true);
          }
        });
      }
    }
  }, [isGeolocationSupported]);

  const requestLocationPermission = async () => {
    if (!isGeolocationSupported) {
      setError('A böngésződ nem támogatja a helymeghatározást');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve(position);
          },
          (error) => {
            reject(error);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
          }
        );
      });

      setCurrentLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy
      });
      setLocationPermission('granted');
      setShowLocationButton(true);
    } catch (error) {
      console.error('Location error:', error);
      switch (error.code) {
        case error.PERMISSION_DENIED:
          setError('Helymeghatározás letiltva. Kérlek engedélyezd a böngésző beállításaiban!');
          setLocationPermission('denied');
          break;
        case error.POSITION_UNAVAILABLE:
          setError('A helymeghatározás nem elérhető');
          break;
        case error.TIMEOUT:
          setError('A helymeghatározás túllépte az időkorlátot');
          break;
        default:
          setError('Ismeretlen hiba történt a helymeghatározás során');
          break;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getNextPageNumber = () => {
    return (data.order || 1) + 1;
  };

  return (
    <>
      {/* Header */}
{/*       <div className="text-center mb-8">
        <div className="inline-block p-3 bg-succ rounded-full mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
      </div> */}

      <h1 className="h1 text-sec">{data.title}</h1>
      {/* Main Content */}
      <div className="mb-6">
        <div className="text-center mb-6">
          <div className="text-lg text-sec leading-relaxed font-semibold">
            {data.text}
          </div>
        </div>

        {/* Story component - render if story field exists */}
        {data.story && (
          <div className="mb-8">
            <StoryBox 
              story={typeof data.story === 'string' ? data.story : data.story?.[language] || ''} 
              title={typeof data.storytitle === 'string' ? data.storytitle : data.storytitle?.[language] || ''} 
            />
          </div>
        )}

        {/* Location-related content - only show if permission not granted */}
        {locationPermission !== 'granted' && (
          <div className="mb-6">
            {/* Permission Status */}
            <div className="flex items-center justify-center mb-4">
              <div className={`w-4 h-4 rounded-full mr-3 ${locationPermission === 'granted' ? 'bg-green-500' :
                  locationPermission === 'denied' ? 'bg-red-500' : 'bg-yellow-500'
                }`}></div>
              <span className="text-sec">
                Helymeghatározás: {
                  locationPermission === 'granted' ? 'Engedélyezve' :
                    locationPermission === 'denied' ? 'Letiltva' : 'Várakozás...'
                }
              </span>
            </div>

            {/* Instructions */}
            <div className="bg-stone-100 border border-amber-600 rounded-lg p-4 mb-4">
              <div className="flex items-start">
                <svg className="w-5 h-5 text-amber-700 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div className="text-stone-800 text-sm">
                  <strong>Fontos:</strong> {data.explanation}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Permission Request Button */}
        {!isGeolocationSupported ? (
          <div className="text-center">
            <div className="bg-red-100 border border-red-600 rounded-lg p-4 mb-4">
              <p className="text-red-800">A böngésződ nem támogatja a helymeghatározást</p>
            </div>
          </div>
        ) : locationPermission !== 'granted' ? (
          <div className="text-center">
            <button
              onClick={requestLocationPermission}
              disabled={isLoading}
              className="inline-flex items-center px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-lg font-semibold border border-red-600"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Helymeghatározás...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Helymeghatározás engedélyezése
                </>
              )}
            </button>
          </div>
        ) : (
          /* Location Granted - Show "I'm There" button */
          <div className="text-center">
            <div className="space-y-4">
              <Link
                href={`/corvinus/${getNextPageNumber()}`}
                className="inline-flex items-center px-8 py-4 bg-red-500 text-white rounded-lg hover:bg-red-600 hover:shadow-xl hover:scale-105 transition-all duration-200 text-xl font-bold border border-red-600 shadow-lg"
              >
                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {data.buttontext}
              </Link>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mt-4 bg-succ bg-opacity-20 border border-succ border-opacity-50 rounded-lg p-4">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-succ mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="text-sec">{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="text-center">
        <Link
          href="/corvinus/2"
          className="inline-flex items-center px-4 py-2 bg-sec text-white rounded-lg hover:bg-opacity-90 transition-colors"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Vissza az előző feladathoz
        </Link>
      </div>
    </>
  );
}
