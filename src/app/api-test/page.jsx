'use client';

export default function ApiKeyTest() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          🗝️ API Key Test
        </h1>
        
        <div className="space-y-4">
          <div className="p-4 rounded-lg border">
            <div className="text-sm text-gray-600 mb-2">Status:</div>
            <div className={`font-semibold ${
              apiKey && apiKey !== 'YOUR_API_KEY' 
                ? 'text-green-600' 
                : 'text-red-600'
            }`}>
              {apiKey && apiKey !== 'YOUR_API_KEY' ? '✅ API Key Found' : '❌ API Key Missing'}
            </div>
          </div>
          
          <div className="p-4 rounded-lg border">
            <div className="text-sm text-gray-600 mb-2">Key Preview:</div>
            <div className="font-mono text-xs break-all">
              {apiKey && apiKey !== 'YOUR_API_KEY' 
                ? `${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}`
                : 'Not configured'
              }
            </div>
          </div>
          
          {apiKey && apiKey !== 'YOUR_API_KEY' && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="text-green-800 font-semibold mb-2">✅ Ready to test!</div>
              <div className="text-sm text-green-600">
                Your API key is configured. You can now test the Google Maps components.
              </div>
            </div>
          )}
          
          {(!apiKey || apiKey === 'YOUR_API_KEY') && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="text-red-800 font-semibold mb-2">⚠️ Setup needed</div>
              <div className="text-sm text-red-600">
                Add your Google Maps API key to .env.local file:
                <br/>
                <code className="bg-gray-100 px-2 py-1 rounded mt-1 block">
                  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key_here
                </code>
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-6 text-center">
          <a 
            href="/test-maps" 
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            🗺️ Test Maps Components
          </a>
        </div>
      </div>
    </div>
  );
}