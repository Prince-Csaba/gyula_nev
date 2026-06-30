const admin = require('firebase-admin');
const serviceAccount = require("./serviceAccountKey.json");

// Inicializálás

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function updateVarkapu2Doc() {
  // Referencia a kollekcióra és a dokumentumra
  const docRef = db.collection('patara_magyar').doc('patara3');

  const data = {
  "completedTitle": {
    "en": "Done!",
    "hu": "Kesz!",
    "de": "Fertig!"
  },
  "correctPair": {
    "number": 3,
    "unit": "lances"
  },
  "correctPairs": [
    {
      "number": 5,
      "unit": "rof"
    },
    {
      "number": 2,
      "unit": "ol"
    },
    {
      "number": 7,
      "unit": "lepes"
    }
  ],
  "errorText": {
    "en": "That pairing is not correct.",
    "hu": "Ez a párosítás nem jó.",
    "de": "Diese Zuordnung ist nicht korrekt."
  },
  "inputtype": "number",
  "measureNumbers": [2, 5, 7],
  "measureUnits": [
    {
      "id": "rof",
      "label": {
        "en": "Ell",
        "hu": "Rőf",
        "de": "Elle"
      },
      "value": "rof"
    },
    {
      "id": "ol",
      "label": {
        "en": "Fathom",
        "hu": "Öl",
        "de": "Klafter"
      },
      "value": "ol"
    },
    {
      "id": "lepes",
      "label": {
        "en": "Step",
        "hu": "Lépés",
        "de": "Schritt"
      },
      "value": "lepes"
    }
  ],
  "order": 31,
  "question": {
    "en": "Match each number with the proper old unit.",
    "hu": "Párosítsd a számot a megfelelő régi mértékegységgel.",
    "de": "Ordne jede Zahl der passenden alten Maßeinheit zu."
  },
  "successText": {
    "en": "Correct matching!",
    "hu": "Helyes párosítás!",
    "de": "Richtig zugeordnet!"
  },
  "swingDurationMs": 15000,
  "title": {
    "en": "Measure the gate!",
    "hu": "Mérd meg a kaput!",
    "de": "Miss das Tor!"
  },
  "type": "measure"
}


  try {
    // A { merge: true } biztosítja, hogy ha már létezik a dokumentum, 
    // csak ezt a mezőt adja hozzá/írja felül, a többit ne törölje (Upsert).
    await docRef.set(data, { merge: true });
    console.log("✅ A 'varkapu3' dokumentum sikeresen frissítve a karakter adatokkal!");
  } catch (error) {
    console.error("❌ Hiba történt a frissítés során:", error);
  }
}

updateVarkapu2Doc();