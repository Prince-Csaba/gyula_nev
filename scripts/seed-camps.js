const fs = require('fs');
const path = require('path');
const vm = require('vm');
const admin = require('firebase-admin');

function loadServiceAccount() {
  const customPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  const defaultPath = path.join(__dirname, 'serviceAccountKey.json');
  const serviceAccountPath = customPath || defaultPath;

  if (!fs.existsSync(serviceAccountPath)) {
    throw new Error(
      `Service account file not found at ${serviceAccountPath}. Set FIREBASE_SERVICE_ACCOUNT_PATH or place serviceAccountKey.json in scripts/.`
    );
  }

  return JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
}

function slugifyName(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function parseDefaultCampsFromMap() {
  const mapFilePath = path.join(__dirname, '..', 'src', 'app', '[language]', 'map', 'page.jsx');
  const source = fs.readFileSync(mapFilePath, 'utf8');

  const markerStart = source.indexOf('const defaultCampMarkers = [');
  if (markerStart === -1) {
    throw new Error('Could not find defaultCampMarkers in map page.');
  }

  const arrayStart = source.indexOf('[', markerStart);
  const markerEndToken = '];\n\n  const [campMarkers';
  const markerEnd = source.indexOf(markerEndToken, arrayStart);

  if (arrayStart === -1 || markerEnd === -1) {
    throw new Error('Could not parse defaultCampMarkers array bounds.');
  }

  const arrayLiteral = source.slice(arrayStart, markerEnd + 1);
  const camps = vm.runInNewContext(arrayLiteral);

  if (!Array.isArray(camps)) {
    throw new Error('Parsed defaultCampMarkers is not an array.');
  }

  return camps;
}

async function seedCamps() {
  const serviceAccount = loadServiceAccount();

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  }

  const db = admin.firestore();
  const camps = parseDefaultCampsFromMap();

  console.log(`Found ${camps.length} fallback camp entries in map page.`);

  const batch = db.batch();

  camps.forEach((camp, index) => {
    const idPart = Number.isFinite(camp.id) ? String(camp.id).padStart(3, '0') : String(index + 1).padStart(3, '0');
    const docId = `${slugifyName(camp.name) || 'camp'}-${idPart}`;

    const docRef = db.collection('camp_markers').doc(docId);

    batch.set(
      docRef,
      {
        name: camp.name || `Camp ${index + 1}`,
        campType: camp.campType || 'hungarian-western',
        iconGlyph: camp.iconGlyph || '⚑',
        fillColor: camp.fillColor || '#64748b',
        strokeColor: camp.strokeColor || '#334155',
        faction: camp.faction || {
          hu: 'Ismeretlen',
          en: 'Unknown',
          de: 'Unbekannt'
        },
        description: camp.description || {
          hu: 'Nincs leiras',
          en: 'No description',
          de: 'Keine Beschreibung'
        },
        position: {
          lat: Number(camp?.position?.lat) || 47.64875,
          lng: Number(camp?.position?.lng) || 18.31949
        },
        sortOrder: Number.isFinite(camp.id) ? camp.id : index + 1,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
  });

  await batch.commit();

  console.log(`Seed completed: ${camps.length} camps upserted into camp_markers.`);
}

seedCamps().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
