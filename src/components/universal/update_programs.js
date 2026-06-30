const admin = require('firebase-admin');
const serviceAccount = require("./serviceAccountKey.json");

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

const db = admin.firestore();

// Friday schedule dataset formatted for Firestore
const programsData = [
  {
    "category": "exhibition",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Militärtechnische- und Fahrzeugschau der MH Klapka György 1. Panzerbrigade, sowie ein Rekrutierungsstand.",
      "en": "Military equipment and vehicle exhibition by the MH Klapka György 1st Armored Brigade, featuring a recruitment point.",
      "hu": "MH Klapka György 1. Páncélosdandár haditechnikai- és járműbemutató, toborzó pont."
    },
    "endTime": "18:00",
    "id": "program_001",
    "locationId": "muvelodesi_haz",
    "startTime": "08:00",
    "title": {
      "de": "Militärtechnische Ausstellung",
      "en": "Military Technology Exhibition",
      "hu": "Haditechnikai és járműbemutató"
    }
  },
  {
    "category": "registration",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Registrierung für das Deák Patara Nationalverteidigungswochenende.",
      "en": "Registration process for the Deák Patara national defense day activities.",
      "hu": "Deák Patara – honvédelmi nap regisztráció."
    },
    "endTime": "09:30",
    "id": "program_002",
    "locationId": "torok_kori_atjaro",
    "startTime": "09:00",
    "title": {
      "de": "Deák Patara Registrierung",
      "en": "Deák Patara Registration",
      "hu": "Deák Patara regisztráció"
    }
  },
  {
    "category": "ceremony",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Eröffnungsfeier und Vorstellung des Tagesprogramms für den Deák Patara Nationalverteidigungstag.",
      "en": "Opening ceremony and presentation of the schedule for the Deák Patara National Defense Day.",
      "hu": "Megnyitó, program ismertetése: Deák Patara - Honvédelmi Nap."
    },
    "endTime": "10:00",
    "id": "program_003",
    "locationId": "varszinpad",
    "startTime": "09:30",
    "title": {
      "de": "Eröffnung des Deák Patara Tages",
      "en": "Deák Patara Opening Ceremony",
      "hu": "Deák Patara megnyitó"
    }
  },
  {
    "category": "educational",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Eine ganztägige historische Zeitreise für Grundschüler durch interaktive Camps und Ausstellungen über das osmanische Ungarn.",
      "en": "An all-day historical time travel adventure primarily for elementary school children featuring interactive camps and exhibitions about Ottoman-era Hungary.",
      "hu": "Egyedülálló programcsomag elsősorban általános iskolásoknak, ahol interaktív táborokon és kiállításokon keresztül élhetik meg a török kori Magyarország történelmét."
    },
    "endTime": "15:00",
    "id": "program_004",
    "locationId": "var_kastely_ter_park",
    "startTime": "10:00",
    "title": {
      "de": "Deák Patara - Nationalverteidigungstag",
      "en": "Deák Patara - National Defense Day",
      "hu": "Deák Patara - Honvédelmi Nap"
    }
  },
  {
    "category": "combat",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Eine interaktive Kampfsimulation und Knappenweihe für Kinder.",
      "en": "An interactive battle reenactment and squire inauguration designed especially for children.",
      "hu": "\"Apródok vs. Martalócok csatája\" apród avatás – gyermekeknek szóló interaktív csata."
    },
    "endTime": "12:00",
    "id": "program_005",
    "locationId": "kastely_ter",
    "startTime": "11:00",
    "title": {
      "de": "Schlacht der Knappen gegen die Marodeure",
      "en": "Battle of Squires vs. Marauders",
      "hu": "Apródok vs. Martalócok csatája"
    }
  },
  {
    "category": "show",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Vorführung von Suchhunden durch die Nationale Steuer- und Zollverwaltung (NAV).",
      "en": "Sniffer dog demonstration presented by the National Tax and Customs Administration (NAV).",
      "hu": "NAV Keresőkutyás bemutató a várudvarban."
    },
    "endTime": "13:30",
    "id": "program_006",
    "locationId": "varudvar",
    "startTime": "13:00",
    "title": {
      "de": "NAV Suchhunde-Vorführung",
      "en": "NAV Sniffer Dog Show",
      "hu": "NAV Keresőkutyás bemutató"
    }
  },
  {
    "category": "dance",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Eine faszinierende Bauchtanz-Performance von Sofia Bellydance auf der Hauptbühne.",
      "en": "A captivating belly dancing performance by Sofia Bellydance on the Castle Stage.",
      "hu": "Sofia Bellydance hastáncbemutató a Várszínpadon."
    },
    "endTime": "14:00",
    "id": "program_007",
    "locationId": "varszinpad",
    "startTime": "13:30",
    "title": {
      "de": "Sofia Bellydance Bauchtanzshow",
      "en": "Sofia Bellydance Show",
      "hu": "Sofia Bellydance hastáncbemutató"
    }
  },
  {
    "category": "show",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Bogenschießvorführung der Schüler der Maarif-Schule mit traditioneller Kaffee- und Teeverkostung.",
      "en": "Archery demonstration by the students of Maarif School, complemented by traditional coffee and tea tasting.",
      "hu": "Maarif Általános Iskola és Gimnázium tanulóinak íjászbemutatója, kávé és tea kóstoltatás."
    },
    "endTime": "14:30",
    "id": "program_008",
    "locationId": "varudvar_torok_kori_atjaro",
    "startTime": "14:00",
    "title": {
      "de": "Bogenschießen und Verkostung",
      "en": "Archery Show and Tasting",
      "hu": "Íjászbemutató és kóstoló"
    }
  },
  {
    "category": "educational",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Präsentation osmanischer Waffen, Ausrüstungen und zeitgenössischer Gewänder.",
      "en": "An authentic demonstration presenting Ottoman weaponry, gear, and traditional costumes.",
      "hu": "\"Kelet katonái\" - oszmán fegyver és viselet bemutató."
    },
    "endTime": "15:00",
    "id": "program_009",
    "locationId": "varszinpad",
    "startTime": "14:30",
    "title": {
      "de": "Soldaten des Ostens",
      "en": "Soldiers of the East",
      "hu": "Kelet katonái"
    }
  },
  {
    "category": "ceremony",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Die offizielle Preisverleihung für die Wettbewerbe des Deák Patara Nationalverteidigungstages.",
      "en": "The official award ceremony concluding the day's historical and defense competitions for students.",
      "hu": "Deák Patara - Honvédelmi Nap ünnepélyes díjkiosztója."
    },
    "endTime": "15:30",
    "id": "program_010",
    "locationId": "varszinpad",
    "startTime": "15:00",
    "title": {
      "de": "Deák Patara Preisverleihung",
      "en": "Deák Patara Award Ceremony",
      "hu": "Deák Patara díjkiosztó"
    }
  },
  {
    "category": "fair",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Eröffnung des historischen Kunsthandwerksmarktes mit 135 traditionellen Händlern.",
      "en": "Opening of the historical craft market featuring 135 traditional artisans displaying their goods.",
      "hu": "„Szabad a vásár” – vásárnyitás. 135 kézműves vásározó mutatja be portékáját."
    },
    "endTime": "21:00",
    "id": "program_011",
    "locationId": "var_kastely_ter",
    "startTime": "15:00",
    "title": {
      "de": "Eröffnung des Kunsthandwerksmarktes",
      "en": "Craft Market Opening",
      "hu": "Vásárnyitás"
    }
  },
  {
    "category": "entertainment",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Ein mobiler Hindernisparcours für die mutigsten Besucher, bereitgestellt von der MH Klapka György 1. Panzerbrigade.",
      "en": "A dynamic mobile obstacle course set up for the bravest attendees by the MH Klapka György 1st Armored Brigade.",
      "hu": "MH Klapka György 1. Páncélosdandár mobil akadálypálya a legbátrabbaknak."
    },
    "endTime": "18:00",
    "id": "program_012",
    "locationId": "kastely_ter",
    "startTime": "15:30",
    "title": {
      "de": "Mobiler Hindernisparcours",
      "en": "Mobile Obstacle Course",
      "hu": "Mobil akadálypálya"
    }
  },
  {
    "category": "exhibition",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Eröffnung der Ausstellung zeitgenössischer Handfeuerwaffen und Kostüme aus den Grenzfestungskriegen im Kuny Domokos Museum.",
      "en": "Grand opening of the exhibition displaying historical small arms, weapons, and Hunyadi costumes from the border castle era.",
      "hu": "\"Vitézek szíve felbuzdul\" - a végvári harcok korának kézifegyverei Hunyadi kosztüm és fegyverkiállítás megnyitója."
    },
    "endTime": "17:00",
    "id": "program_013",
    "locationId": "kuny_domokos_muzeum",
    "startTime": "16:00",
    "title": {
      "de": "Waffen- und Kostümausstellung",
      "en": "Weapons and Costumes Exhibition",
      "hu": "Vitézek szíve felbuzdul kiállításmegnyitó"
    }
  },
  {
    "category": "educational",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Ankunft der verschiedenen historischen Reenactment-Gruppen und Aufbau ihrer historischen Zeltlager.",
      "en": "Arrival of various historical reenactment groups and the setting up of their authentic military camps.",
      "hu": "Hagyományőr csapatok érkezése, táborok építése."
    },
    "endTime": "18:00",
    "id": "program_014",
    "locationId": "var_kastely_ter",
    "startTime": "16:00",
    "title": {
      "de": "Ankunft der Reenactors",
      "en": "Arrival of Reenactment Teams",
      "hu": "Hagyományőr csapatok érkezése"
    }
  },
  {
    "category": "ceremony",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Kranzniederlegung an der Gedenktafel von Graf Miklós Pálffy und den tapferen Helden, die an der Burg kämpften.",
      "en": "Wreath-laying ceremony honoring Count Miklós Pálffy and the historical heroes who fought at the fortress.",
      "hu": "gróf Pálffy Miklós és a várnál harcolt Hősök Emléktáblájának koszorúzása."
    },
    "endTime": "17:15",
    "id": "program_015",
    "locationId": "torok_kori_atjaro",
    "startTime": "17:00",
    "title": {
      "de": "Gedenkzeremonie und Kranzniederlegung",
      "en": "Wreath-Laying Memorial Ceremony",
      "hu": "Emléktábla koszorúzás"
    }
  },
  {
    "category": "exhibition",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Gemeinsame Eröffnung der Grafik-Ausstellung 'Hagyaték' von Roland Birta und der Ebru-Kunstausstellung von Orsolya Takács.",
      "en": "Joint opening ceremony for Roland Birta's 'Hagyaték' graphic design exhibition and Orsolya Takács's Ebru art exhibition.",
      "hu": "Birta Roland - „Hagyaték” grafikai kiállítás és Takács Orsolya - Ebru kiállítás megnyitó."
    },
    "endTime": "18:00",
    "id": "program_016",
    "locationId": "torok_kori_atjaro",
    "startTime": "17:15",
    "title": {
      "de": "Grafik- und Ebru-Kunstausstellungen",
      "en": "Graphic and Ebru Art Exhibitions",
      "hu": "Művészeti kiállítások megnyitója"
    }
  },
  {
    "category": "concert",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Jahresabschlusskonzert und Folkloreauftritt des Volkskunstvereins Pötörke.",
      "en": "School year-closing performance and folk show by the Pötörke Folk Art Association.",
      "hu": "Pötörke Népművészeti Egyesület tanévzáró műsora."
    },
    "endTime": "18:30",
    "id": "program_017",
    "locationId": "kastely_park_szinpad",
    "startTime": "17:30",
    "title": {
      "de": "Pötörke Volkskunsthauptshow",
      "en": "Pötörke Folk Art Association Show",
      "hu": "Pötörke Népművészeti Egyesület műsora"
    }
  },
  {
    "category": "concert",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Musikalische Darbietung des MH Tata Garnisonsorchesters unter der Leitung von Major Attila Balázs.",
      "en": "Concert by the MH Tata Garrison Military Band, conducted by Major Attila Balázs.",
      "hu": "MH Tata helyőrségi zenekar bemutatója - karmester: Balázs Attila őrnagy."
    },
    "endTime": "18:30",
    "id": "program_018",
    "locationId": "varszinpad",
    "startTime": "17:30",
    "title": {
      "de": "Militärorchester-Konzert Tata",
      "en": "MH Tata Garrison Military Band Concert",
      "hu": "MH Tata helyőrségi zenekar bemutatója"
    }
  },
  {
    "category": "fair",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Weinhof geöffnet mit erlesenen Weinen lokaler Winzer aus dem Weinbaugebiet Neszmély.",
      "en": "Wine Yard venue hosting premium wine tastings from the finest selections of the local Neszmély wine region.",
      "hu": "Borudvar – borkóstoló a neszmélyi borvidék legfinomabb boraiból."
    },
    "endTime": "23:00",
    "id": "program_019",
    "locationId": "kastely_ter",
    "startTime": "18:00",
    "title": {
      "de": "Weinhof und Weinverkostung",
      "en": "Wine Yard Tastings",
      "hu": "Borudvar"
    }
  },
  {
    "category": "educational",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Hauptmannsinspektion der Reenactment-Truppen, Kleidungs- und Waffeninspektion, gefolgt von einer koordinierten Musketensalve.",
      "en": "Grand captain's review of the historical forces, clothing and weapon inspection, coordinated musket volleys, and ceremonial ribbon tying.",
      "hu": "Szalutáció - hagyományőrségek főkapitányi szemléje, fegyver és viselet mustra, muskéta lövés vezényelve, emlékszalag kötés."
    },
    "endTime": "20:30",
    "id": "program_020",
    "locationId": "kastely_ter",
    "startTime": "19:30",
    "title": {
      "de": "Militärischer Gruß und Inspektion",
      "en": "Salutation and Historical Inspection",
      "hu": "Szalutáció"
    }
  },
  {
    "category": "show",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Ein spektakulärer Fackelzug, gefolgt von einer feierlichen Ehrensalve und einem atemberaubenden Feuerwerk über dem See.",
      "en": "A spectacular torchlight parade followed by a ceremonial gun salute and a breathtaking fireworks display.",
      "hu": "Fáklyás felvonulás, díszsortűz, tűzijáték."
    },
    "endTime": "21:30",
    "id": "program_021",
    "locationId": "kastely_ter_var_topart",
    "startTime": "20:30",
    "title": {
      "de": "Fackelzug und Feuerwerk",
      "en": "Torchlight Parade and Fireworks",
      "hu": "Fáklyás felvonulás és tűzijáték"
    }
  },
  {
    "category": "concert",
    "date": "2025-06-06",
    "day": "friday",
    "description": {
      "de": "Ein lebhaftes historisches Konzert mit traditioneller Weltmusik und gemeinsamem Tanzhaus von der Band Szelindek.",
      "en": "An energetic historical early-world music concert and interactive folk dance house hosted by the Szelindek ensemble.",
      "hu": "Szelindek Régi-Világzene forgatag és táncház."
    },
    "endTime": "23:00",
    "id": "program_022",
    "locationId": "kastely_ter",
    "startTime": "21:30",
    "title": {
      "de": "Szelindek Altweltmusik-Tanzhaus",
      "en": "Szelindek Early-World Music Dance House",
      "hu": "Szelindek Régi-Világzene és táncház"
    }
  }
];

// Helper to remove colons from timestamps to create clean document keys (e.g., "17:30" -> "1730")
function formatTimeId(timeStr) {
    return timeStr.replace(':', '');
}

async function uploadFestivalPrograms() {
    console.log("⏳ Initializing Firestore upload to 'programs' collection...");
    
    // We'll track success metrics
    let successCount = 0;
    let errorCount = 0;

    for (const program of programsData) {
        // Constructing descriptive doc names dynamically: day_starttime (e.g., "friday_1430")
        const docName = `${program.day}_${formatTimeId(program.startTime)}`;
        
        // Target documentation instance inside the 'programs' collection
        const docRef = db.collection('programs').doc(docName);

        try {
            // merge: true keeps any pre-existing additional tracking data safe from getting wiped out
            await docRef.set(program, { merge: true });
            console.log(`✅ Document successfully written/merged: ${docName}`);
            successCount++;
        } catch (error) {
            console.error(`❌ Failed writing document ${docName}:`, error);
            errorCount++;
        }
    }

    console.log(`\n============== Upload Complete ==============`);
    console.log(`🚀 Successfully uploaded/merged: ${successCount} entries.`);
    if (errorCount > 0) {
        console.log(`⚠️ Errors encountered: ${errorCount} entries failed.`);
    }
}

// Fire the processing execution
uploadFestivalPrograms();