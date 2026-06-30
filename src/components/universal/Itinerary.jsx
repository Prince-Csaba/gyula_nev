'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import StoryBox from '../subcomps/StoryBox';
import PageNavigation from './PageNavigation';
import { useTranslations } from '../../hooks/useTranslations';

export default function Itinerary({ data }) {
  // Get all translation and language logic from custom hook
  const { language, collection, getText, nav, ui } = useTranslations(data);
  // State to track which points have been revealed/checked in
  const [revealedPoints, setRevealedPoints] = useState([1]); // First point is always revealed

  // Extract content using the helper function
  const title = getText('title');
  const text = getText('text');
  const buttontext = getText('buttontext');
  const storytitle = getText('storytitle');
  const story = getText('story');

  // Helper function to get translated point field
  const getPointText = (fieldName) => {
    const value = data[fieldName];
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[language] || value.hu || '';
  };

  // Generate points based on stations count
  const generatePoints = () => {
    const stations = data.stations || 2;
    const points = [];
    
    for (let i = 1; i <= stations; i++) {
      const pointName = getPointText(`p${i}name`) || `Állomás ${i}`;
      const isStartOrEnd = i === 1 || i === stations;
      
      points.push({
        number: i,
        name: pointName,
        isStartOrEnd: isStartOrEnd,
        guide: getPointText(`p${i}guide`) || '',
        buttonText: getPointText(`p${i}buttontextfound`) || ui.found || 'Megtaláltam!'
      });
    }
    
    return points;
  };

  // Function to handle checking in at a point
  const handleCheckIn = (pointNumber) => {
    setRevealedPoints(prev => [...prev, pointNumber]);
  };

  // Function to check if a point should be revealed
  const isPointRevealed = (pointNumber) => {
    return revealedPoints.includes(pointNumber);
  };

  // Function to check if we should show guide for next point
  const shouldShowGuide = (pointNumber) => {
    // Show guide if this point is not revealed yet AND the previous point is revealed
    return pointNumber > 1 && !isPointRevealed(pointNumber) && isPointRevealed(pointNumber - 1);
  };

  const points = generatePoints();

  return (
    <>
      {/* Title */}
      <h1 className="h1 text-sec">
        {title || 'Útvonal'}
      </h1>

      {/* Main Text */}
      {text && (
        <div className="bg-pri p-6 rounded-xl mb-6 border border-sec border-opacity-30">
          <p className="text-lg md:text-xl text-sec leading-relaxed font-semibold">
            {text}
          </p>
        </div>
      )}

      {/* Story component - render if story field exists */}
      {story && (
        <div className="mb-8">
          <StoryBox story={story} title={storytitle || ''} />
        </div>
      )}

      {/* Itinerary Visual */}
      <div className="bg-pri p-8 rounded-xl mb-8">
        <div className="flex flex-col items-center justify-center">
          {points.map((point, index) => (
            <React.Fragment key={point.number}>
              {/* Show point if revealed, or guide if it's the next point to reveal */}
              {isPointRevealed(point.number) ? (
                /* Revealed Point */
                <div className="flex flex-col items-center">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg bg-succ`}>
                    <span className="text-white text-2xl font-bold">{point.number}</span>
                  </div>
                  <p className="text-sec text-sm font-semibold mt-2 text-center max-w-32">
                    {point.name}
                  </p>
                </div>
              ) : shouldShowGuide(point.number) ? (
                /* Guide Text with Check-in Button */
                <div className="bg-sec bg-opacity-10 p-6 rounded-xl border border-sec border-opacity-20 max-w-md">
                  <p className="text-lg text-pri leading-relaxed mb-4 font-semibold">
                    {point.guide}
                  </p>
                  <button
                    onClick={() => handleCheckIn(point.number)}
                    className="w-full px-6 py-3 bg-succ text-white rounded-xl hover:opacity-80 transition-all duration-200 font-semibold"
                  >
                    {point.buttonText}
                  </button>
                </div>
              ) : null}

              {/* Vertical Dotted Line (show only if current element is visible and not the last point) */}
              {(isPointRevealed(point.number) || shouldShowGuide(point.number)) && index < points.length - 1 && (
                <div className="my-6">
                  <div className="border-l-4 border-dotted border-sec opacity-60 h-12"></div>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Continue Button - only show when all points are revealed */}
      {revealedPoints.length >= points.length && (
        <div className="text-center mb-8">
          <Link
            href={`/${language}/${collection}/${data.order + 1}`}
            className="inline-block px-8 py-4 bg-succ text-white rounded-xl hover:opacity-80 transition-all duration-200 text-lg font-semibold"
          >
            {buttontext || nav.continue}
          </Link>
        </div>
      )}

      
      {/* Page Navigation */}
      <PageNavigation 
        data={data}
        language={language}
        collection={collection}
        showPrevious={true}
        showHome={true}
      />
    </>
  );
}
