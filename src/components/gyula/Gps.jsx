'use client';

import Link from 'next/link';

export default function Gps({ data }) {
  const getNextPageNumber = () => {
    return (data.order || 1) + 1;
  };

  return (
    <>
      {/* Cool red circle background element */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-succ rounded-full opacity-20 z-0"></div>
      
      {/* Title */}
      <h1 className="h1 text-sec">
        {data.title}
      </h1>
      
      {/* Location Description */}
      {data.text && (
        <div className="text-sec p-6 mb-8 relative z-10">
          <p className="text-lg md:text-xl leading-relaxed text-center">
            {data.text}
          </p>
        </div>
      )}

      {/* Status Display */}
      <div className="rounded-xl p-6 mb-8 border bg-pri border-sec border-opacity-30 relative z-10">
        <div className="flex items-center justify-center mb-3">
          <svg className="w-8 h-8 text-succ" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <span className="ml-3 text-lg font-medium text-sec">
            GPS komponens - csak design
          </span>
        </div>
        
        <div className="text-center text-sm text-sec space-y-1 opacity-70">
          <div>Logic removed - design only</div>
        </div>
      </div>

      {/* Action Button */}
      <div className="text-center space-y-4 relative z-10">
        <button
          className="inline-flex items-center px-8 py-4 bg-succ text-white rounded-xl hover:opacity-80 transition-all duration-200 text-xl font-bold shadow-lg"
        >
          <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Design Only - No Logic
        </button>
      </div>

      {/* Help text */}
      {data.explanation && (
        <div className="mt-6 bg-pri border border-sec border-opacity-30 rounded-xl p-4 relative z-10">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-succ mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div className="text-sec text-sm">
              <strong>Segítség:</strong> {data.explanation}
            </div>
          </div>
        </div>
      )}

      {/* Skip option */}
      <div className="mt-6 text-center relative z-10">
        <Link
          href={`/gyula/${getNextPageNumber()}`}
          className="inline-flex items-center px-6 py-3 bg-sec text-white rounded-xl hover:opacity-80 transition-all duration-200"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Feladat átugása
        </Link>
      </div>

      {/* Page Info and Navigation */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center text-center mt-8 relative z-10">
        <div className="text-sec">
          <span className="text-sm">Oldal {data.order}</span>
        </div>
        
        {/* Navigation buttons */}
        <div className="flex gap-4">
          {data.order > 1 && (
            <Link
              href={`/gyula/${data.order - 1}`}
              className="button-pri"
            >
              ← Előző
            </Link>
          )}
          
          <Link
            href="/"
            className="px-6 py-3 bg-pri text-sec rounded-xl hover:opacity-80 transition-all duration-200"
          >
            🏠 Főoldal
          </Link>
        </div>
      </div>
    </>
  );
}