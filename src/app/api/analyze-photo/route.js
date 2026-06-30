import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { image, keywords } = await request.json();
    
    if (!image) {
      return NextResponse.json(
        { error: 'Hiányzik a kép' },
        { status: 400 }
      );
    }

    // Check if API key exists
    const apiKey = process.env.GOOGLE_CLOUD_API_KEY;
    if (!apiKey) {
      console.error('Missing GOOGLE_CLOUD_API_KEY');
      return NextResponse.json(
        { error: 'Hiányzik a Google Cloud API kulcs' },
        { status: 500 }
      );
    }

    console.log('Calling Vision API with key:', apiKey.substring(0, 10) + '...');
    console.log('Keywords to search for:', keywords);

    // Google Vision API call using API key
    const visionResponse = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              image: {
                content: image,
              },
              features: [
                {
                  type: 'TEXT_DETECTION',
                  maxResults: 50,
                },
                {
                  type: 'LABEL_DETECTION',
                  maxResults: 50,
                },
                {
                  type: 'OBJECT_LOCALIZATION',
                  maxResults: 50,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!visionResponse.ok) {
      const errorData = await visionResponse.json();
      console.error('Vision API error:', errorData);
      console.error('Status:', visionResponse.status);
      console.error('Status Text:', visionResponse.statusText);
      
      // Return more specific error messages
      if (visionResponse.status === 403) {
        return NextResponse.json(
          { error: 'Google Vision API nincs engedélyezve ehhez a projekthez' },
          { status: 403 }
        );
      } else if (visionResponse.status === 400) {
        return NextResponse.json(
          { error: 'Hibás kérés a Vision API-hoz' },
          { status: 400 }
        );
      } else {
        return NextResponse.json(
          { error: `Vision API hiba: ${visionResponse.status} - ${errorData.error?.message || 'Ismeretlen hiba'}` },
          { status: 500 }
        );
      }
    }

    const visionData = await visionResponse.json();
    const annotations = visionData.responses[0];

    // Extract all text from the image
    let allText = '';
    if (annotations.textAnnotations) {
      allText = annotations.textAnnotations[0]?.description || '';
    }

    // Extract labels
    const labels = annotations.labelAnnotations || [];
    const labelNames = labels.map(label => label.description.toLowerCase());

    // Extract objects
    const objects = annotations.localizedObjectAnnotations || [];
    const objectNames = objects.map(obj => obj.name.toLowerCase());

    // Combine all detected content
    const allDetectedContent = [
      allText.toLowerCase(),
      ...labelNames,
      ...objectNames,
    ].join(' ');

    console.log('Detected content:', allDetectedContent);
    console.log('Looking for keywords:', keywords);

    // Check which keywords are found
    const foundKeywords = keywords.filter(keyword => {
      const keywordLower = keyword.toLowerCase();
      return allDetectedContent.includes(keywordLower) ||
             labelNames.some(label => label.includes(keywordLower)) ||
             objectNames.some(obj => obj.includes(keywordLower));
    });

    console.log('Found keywords:', foundKeywords);

    return NextResponse.json({
      success: foundKeywords.length > 0,
      foundKeywords,
      detectedLabels: labelNames,
      detectedObjects: objectNames,
      detectedText: allText,
    });

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: `Hiba a kép elemzése során: ${error.message}` },
      { status: 500 }
    );
  }
}
