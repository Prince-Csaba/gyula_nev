'use client';

export default function BiztonsagPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 to-amber-50 p-4">
      <div className="max-w-4xl mx-auto py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-amber-800 mb-4">
            Biztonsági Utasítások
          </h1>
          <div className="w-24 h-1 bg-amber-600 mx-auto rounded-full"></div>
        </div>

        {/* Safety Content */}
        <div className="bg-white rounded-xl shadow-lg p-8 md:p-12 border border-amber-200">
          <div className="flex items-start mb-6">
            <div className="text-5xl mr-6 text-amber-600">⚠️</div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-amber-800 mb-4">
                Fontos Biztonsági Információk
              </h2>
              
              <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed">
                <p className="mb-6">
                  Ez egy interaktív történelmi játék, amit a <strong>hodoltsagkora.hu</strong> csapata készített, főleg a saját szórakoztatásra.
                </p>
                
                <div className="bg-amber-50 border-l-4 border-amber-500 p-6 mb-6 rounded-r-lg">
                  <h3 className="font-semibold text-amber-800 mb-3">A feladatok biztonsága:</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• A feladatok <strong>nem teszik ki</strong> a résztvevőt semmilyen veszélynek</li>
                    <li>• <strong>Nem kell</strong> lezárt területre, épületek belsejébe, vagy veszélyes helyekre menni</li>
                    <li>• <strong>Nem kell semmihez hozzányúlni</strong></li>
                  </ul>
                </div>

                <div className="bg-red-50 border-l-4 border-red-500 p-6 mb-6 rounded-r-lg">
                  <h3 className="font-semibold text-red-800 mb-3">A résztvevő kötelezettségei:</h3>
                  <p className="text-gray-700">
                    Az app használója a játék elkezdésével vállalja, hogy a <strong>biztonság és a józan ész szabályait betartva</strong>, 
                    körültekintően és udvariasan fog eljárni, amikor a játékban részt vesz.
                  </p>
                </div>

                <div className="bg-blue-50 border-l-4 border-blue-500 p-6 mb-6 rounded-r-lg">
                  <h3 className="font-semibold text-blue-800 mb-3">Fontos figyelmeztetés:</h3>
                  <p className="text-gray-700">
                    Ha úgy érzed, hogy a játék bármelyik pontja <strong>nem felel meg neked</strong>, 
                    azonnal <strong>hagyd abba a játékot</strong>.
                  </p>
                </div>

                <div className="bg-gray-100 border border-gray-300 p-6 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-3">Jogi nyilatkozat:</h3>
                  <p className="text-gray-600 text-sm">
                    A szervezők <strong>semmilyen felelősséget nem vállalnak</strong> esetleges balesetekért vagy károkért.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="text-center mt-8">
          <a
            href="/"
            className="inline-flex items-center px-8 py-4 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-all duration-200 text-lg font-semibold shadow-lg hover:shadow-xl"
          >
            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Vissza a főoldalra
          </a>
        </div>
      </div>
    </div>
  );
}
