import Link from 'next/link';

export const metadata = {
  title: 'Tájékoztató',
  description: 'Cookie-, adatkezelési és biztonsági tájékoztató.',
};

const infoBlocks = [
  {
    languageTitle: 'Magyar',
    sections: {
      data: {
        title: 'Adatkezelési tájékoztató',
        items: [
          'A játék használatához személyes adatot nem kérünk, és személyes adatot nem tárolunk.',
          'A GPS-pozíciót kizárólag a játék pillanatnyi működéséhez használjuk, és nem mentjük el.',
          'A feladatok során készített vagy elemzett fotókat nem mentjük el, és nem tároljuk.'
        ]
      },
      cookies: {
        title: 'Cookie tájékoztató',
        items: [
          'Az oldalon lehetnek analitikai cookie-k, amelyek az oldal használatának mérését szolgálják.',
          'Az analitikai mérést a Google szolgáltatása végezheti, az adatok kezelése a Google rendszerében történik, nem a mi rendszerünkben.',
          'A cookie-k a böngésző beállításaiban bármikor letilthatók vagy törölhetők.'
        ]
      },
      safety: {
        title: 'Biztonsági tájékoztató',
        items: [
          'A játék teljesítése közben a legfontosabb a résztvevő biztonsága.',
          'Kérjük, semmilyen helyzetben ne tegye ki magát veszélynek. Ha egy feladat bizonytalan vagy kockázatos, lépje át, és a józan észt kövesse.',
          'Nem kell lezárt területre bemenni, és nem kell semmihez hozzányúlni.',
          'A hagyományőrzőkkel lehet beszélgetni, de kérjük, minden esetben tisztelje a személyes terüket és iránymutatásaikat.'
        ]
      }
    }
  },
  {
    languageTitle: 'English',
    sections: {
      data: {
        title: 'Data processing notice',
        items: [
          'We do not request personal data to use the game, and we do not store personal data.',
          'GPS position is used only for real-time gameplay functionality and is not saved.',
          'Photos created or analyzed during tasks are not saved and are not stored.'
        ]
      },
      cookies: {
        title: 'Cookie notice',
        items: [
          'The site may use analytics cookies to measure website usage.',
          'Analytics may be provided by Google. Data processing for analytics takes place in Google systems, not in our systems.',
          'Cookies can be disabled or deleted at any time in browser settings.'
        ]
      },
      safety: {
        title: 'Safety notice',
        items: [
          'The participant’s safety is the top priority while completing the game.',
          'Please do not put yourself in any dangerous situation. If a task seems uncertain or risky, skip it and follow common sense.',
          'You do not need to enter restricted areas, and you do not need to touch anything.',
          'You may talk to reenactors, but please respect their personal space and guidance.'
        ]
      }
    }
  },
  {
    languageTitle: 'Deutsch',
    sections: {
      data: {
        title: 'Hinweise zur Datenverarbeitung',
        items: [
          'Für die Nutzung des Spiels erheben wir keine personenbezogenen Daten und speichern keine personenbezogenen Daten.',
          'Die GPS-Position wird nur für die aktuelle Spielfunktion verwendet und nicht gespeichert.',
          'Fotos, die während der Aufgaben erstellt oder analysiert werden, werden nicht gespeichert.'
        ]
      },
      cookies: {
        title: 'Cookie-Hinweis',
        items: [
          'Auf der Website können Analyse-Cookies verwendet werden, um die Nutzung der Seite zu messen.',
          'Die Analyse kann durch Google erfolgen. Die Verarbeitung der Analysedaten erfolgt in den Systemen von Google, nicht in unseren Systemen.',
          'Cookies können jederzeit in den Browsereinstellungen deaktiviert oder gelöscht werden.'
        ]
      },
      safety: {
        title: 'Sicherheitshinweis',
        items: [
          'Die Sicherheit der Teilnehmenden hat bei der Durchführung des Spiels oberste Priorität.',
          'Bitte bringen Sie sich in keine gefährliche Situation. Wenn eine Aufgabe unsicher oder riskant erscheint, überspringen Sie sie und handeln Sie mit gesundem Menschenverstand.',
          'Sie müssen keine gesperrten Bereiche betreten und nichts berühren.',
          'Gespräche mit Reenactors sind möglich, bitte respektieren Sie jedoch deren persönlichen Raum und Hinweise.'
        ]
      }
    }
  }
];

export default async function TajekoztatoPage({ params }) {
  const { language } = await params;

  return (
    <main className="min-h-screen bg-[#F6F1E7] px-4 py-8 text-stone-900">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="space-y-2 rounded-xl border border-stone-300 bg-white/70 p-6">
          <h1 className="text-3xl font-bold">Tájékoztató</h1>
          <p className="text-lg">Cookie, adatkezelési és biztonsági információk</p>
          <p className="text-sm text-stone-700">
            Ez az oldal mindhárom nyelven tartalmazza ugyanazt a tájékoztatást.
          </p>
          <p className="text-sm text-stone-700">
            This page contains the same information in all three languages. Please scroll down for English and German.
          </p>
          <p className="text-sm text-stone-700">
            Diese Seite enthält dieselben Informationen in drei Sprachen. Bitte scrollen Sie nach unten für Englisch und Deutsch.
          </p>
          <Link href={`/${language}`} className="inline-block pt-2 text-sm font-semibold text-[#7D1F16] hover:underline">
            Vissza a főoldalra
          </Link>
        </header>

        {infoBlocks.map((block) => (
          <section key={block.languageTitle} className="space-y-5 rounded-xl border border-stone-300 bg-white/70 p-6">
            <h2 className="text-2xl font-bold">{block.languageTitle}</h2>

            <div className="space-y-2">
              <h3 className="text-xl font-semibold">{block.sections.data.title}</h3>
              {block.sections.data.items.map((item) => (
                <p key={item} className="leading-relaxed">
                  {item}
                </p>
              ))}
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-semibold">{block.sections.cookies.title}</h3>
              {block.sections.cookies.items.map((item) => (
                <p key={item} className="leading-relaxed">
                  {item}
                </p>
              ))}
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-semibold">{block.sections.safety.title}</h3>
              {block.sections.safety.items.map((item) => (
                <p key={item} className="leading-relaxed">
                  {item}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}