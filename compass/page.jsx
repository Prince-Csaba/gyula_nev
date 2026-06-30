'use client';

import React, { useEffect, useState } from 'react';

export default function CompassPage() {
  const [coords, setCoords] = useState({ lat: null, lon: null });
  const [alpha, setAlpha] = useState(0); // 0 is "north"

  // Get geolocation
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.watchPosition(
        pos => {
          setCoords({
            lat: pos.coords.latitude.toFixed(6),
            lon: pos.coords.longitude.toFixed(6),
          });
        },
        err => {
          setCoords({ lat: 'Error', lon: 'Error' });
        }
      );
    }
  }, []);

  // Listen to device orientation (alpha = compass direction)
  useEffect(() => {
    function handleOrientation(event) {
      // event.alpha is the compass heading (in degrees)
      setAlpha(event.alpha ?? 0);
    }

    if ('DeviceOrientationEvent' in window) {
      window.addEventListener('deviceorientation', handleOrientation, true);
    }
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, []);

  // Calculate rotation for the dot (north)
  const rotation = alpha ? 360 - alpha : 0;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'sans-serif',
      background: '#fafafa'
    }}>
      <h2 style={{ marginBottom: 8 }}>Compass</h2>
      <div style={{ marginBottom: 16 }}>
        <span>Latitude: {coords.lat ?? '...'}</span><br />
        <span>Longitude: {coords.lon ?? '...'}</span>
      </div>
      <div style={{
        position: 'relative',
        width: 220,
        height: 220,
        marginBottom: 10,
        background: '#fff',
        borderRadius: '50%',
        border: '2px solid #333',
        boxShadow: '0 2px 8px #bbb'
      }}>
        {/* Compass dot for north */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 16,
            height: 16,
            background: '#e00',
            borderRadius: '50%',
            transform: `translate(-50%, -100px) rotate(${rotation}deg)`,
            transformOrigin: '50% 90px'
          }}
        />
        {/* Center point */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 8,
            height: 8,
            background: '#333',
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)'
          }}
        />
        {/* N label */}
        <span style={{
          position: 'absolute',
          left: '50%',
          top: 10,
          transform: 'translateX(-50%)',
          fontWeight: 'bold',
          color: '#555'
        }}>N</span>
      </div>
      <div style={{ color: '#888', fontSize: 12 }}>
        (Rotate your phone to see the compass move)
      </div>
    </div>
  );
}