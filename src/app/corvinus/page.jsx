'use client';

import Link from 'next/link';

export default function CorvinusLanding() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-amber-800 to-amber-700 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl shadow-xl p-8 md:p-12 border border-amber-600 text-center">
          {/* Castle Explorer Branding */}
          <div className="text-amber-200 text-sm font-medium mb-4">
            🏰 Castle Explorer
          </div>

          {/* Corvinus Title */}
          <h1 className="text-4xl md:text-6xl font-bold text-amber-100 mb-6">
            Corvinus Történet
          </h1>
          
          {/* Hero Description */}
          <div className="text-amber-100 text-lg md:text-xl mb-8 space-y-4">
            <p>
              Lépj be Hunyadi Mátyás király világába és fedezd fel 
              a középkori Magyarország egyik legnagyobb uralkodójának történetét.
            </p>
            
            <p className="text-amber-200">
              Egy interaktív kaland vár, ahol te vagy a főszereplő!
            </p>
          </div>

          {/* Game Info */}
          <div className="bg-amber-900 bg-opacity-30 rounded-xl p-6 mb-8 border border-amber-600">
            <h3 className="text-amber-100 font-semibold text-lg mb-4">
              ⚔️ Mit vár rád?
            </h3>
            
            <div className="grid md:grid-cols-3 gap-4 text-amber-200">
              <div>
                <div className="text-2xl mb-2">🗺️</div>
                <div className="font-medium">GPS Kalandok</div>
                <div className="text-sm">Valódi helyszínek felfedezése</div>
              </div>
              
              <div>
                <div className="text-2xl mb-2">🧩</div>
                <div className="font-medium">Rejtélyek</div>
                <div className="text-sm">Történelmi puzzle-ok megoldása</div>
              </div>
              
              <div>
                <div className="text-2xl mb-2">📚</div>
                <div className="font-medium">Történelem</div>
                <div className="text-sm">Mátyás király kora életre kel</div>
              </div>
            </div>
          </div>

          {/* Duration Info */}
          <div className="text-amber-200 text-sm mb-8">
            ⏱️ Időtartam: kb. 30-45 perc | 📍 Helyszín: Corvinus környéke
          </div>

          {/* Start Game Button */}
          <div className="space-y-4">
            <Link
              href="/corvinus/1"
              className="inline-block px-10 py-4 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-all duration-200 text-xl font-bold shadow-lg hover:shadow-xl hover:scale-105"
            >
              🎭 Kaland Indítása
            </Link>
            
            <div className="text-amber-300 text-sm">
              Kattints a gombra és kezdődhet a történet!
            </div>
          </div>

          {/* Back to Home */}
          <div className="mt-8">
            <Link
              href="/"
              className="text-amber-300 hover:text-amber-100 transition-colors duration-200 text-sm"
            >
              ← Vissza a főoldalra
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}