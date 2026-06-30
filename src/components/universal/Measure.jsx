'use client';

import Link from 'next/link';
import { useState } from 'react';
import StoryBox from '../subcomps/StoryBox';
import PageNavigation from './PageNavigation';
import PataraNavbar from '../PataraNavbar';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { useTranslations } from '../../hooks/useTranslations';

function toNormalizedText(value) {
  return String(value || '').trim().toLowerCase();
}

function resolveLocalizedText(value, language, fallback = '') {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  if (value && typeof value === 'object') {
    const localized = value[language] || value.hu || value.en;
    if (localized != null) {
      return String(localized);
    }
  }

  return fallback;
}

function parseNumberOptions(data, language, getText) {
  const source = Array.isArray(data.measureNumbers)
    ? data.measureNumbers
    : Array.isArray(data.numbers)
      ? data.numbers
      : null;

  if (source) {
    return source
      .map((item) => resolveLocalizedText(item, language, ''))
      .filter(Boolean);
  }

  const fromText = getText('numbers');
  if (typeof fromText === 'string' && fromText.trim()) {
    return fromText.split(',').map((item) => item.trim()).filter(Boolean);
  }

  return [];
}

function parseUnitOptions(data, language, getText) {
  if (Array.isArray(data.measureUnits)) {
    return data.measureUnits.map((unit, index) => {
      if (typeof unit === 'string') {
        return { value: unit, label: unit, id: String(index) };
      }

      const label = resolveLocalizedText(unit.label, language, resolveLocalizedText(unit.value, language, ''));
      const value = resolveLocalizedText(unit.value, language, label);

      return {
        value,
        label,
        id: unit.id || String(index)
      };
    });
  }

  if (Array.isArray(data.units)) {
    return data.units.map((unit, index) => {
      const value = resolveLocalizedText(unit, language, '');
      return { value, label: value, id: String(index) };
    }).filter((unit) => unit.value);
  }

  const fromText = getText('units');
  if (typeof fromText === 'string' && fromText.trim()) {
    return fromText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((unit, index) => ({ value: unit, label: unit, id: String(index) }));
  }

  return [];
}

function getCorrectPairs(data, language, getText) {
  const pairs = [];

  if (Array.isArray(data.correctPairs)) {
    data.correctPairs.forEach((pair) => {
      if (!pair) return;

      const number = resolveLocalizedText(pair.number, language, '');
      const unit = resolveLocalizedText(pair.unit, language, '');

      if (number && unit) {
        pairs.push({ number, unit });
      }
    });
  }

  const directNumber = resolveLocalizedText(
    data.correctNumber ?? getText('correctNumber') ?? data.correctPair?.number,
    language,
    ''
  );
  const directUnit = resolveLocalizedText(
    data.correctUnit ?? getText('correctUnit') ?? data.correctPair?.unit,
    language,
    ''
  );

  if (directNumber && directUnit) {
    pairs.push({ number: directNumber, unit: directUnit });
  }

  return pairs;
}

export default function Measure({ data }) {
  const { language, collection, getText } = useTranslations(data);

  const title = resolveLocalizedText(getText('title'), language, language === 'hu' ? 'Mérés' : language === 'de' ? 'Messung' : 'Measurement');
  const text = resolveLocalizedText(getText('text'), language, '');
  const question = resolveLocalizedText(getText('question'), language, '');
  const successText = resolveLocalizedText(
    getText('successText'),
    language,
    language === 'hu' ? 'Helyes! Ez a megfelelő mérés.' : language === 'de' ? 'Richtig! Das ist die passende Messung.' : 'Correct! This is the right measurement.'
  );
  const errorText = resolveLocalizedText(
    getText('errorText'),
    language,
    language === 'hu' ? 'Ez nem a megfelelő párosítás.' : language === 'de' ? 'Diese Zuordnung ist nicht korrekt.' : 'This is not the correct matching.'
  );

  const numberOptions = parseNumberOptions(data, language, getText);
  const unitOptions = parseUnitOptions(data, language, getText);
  const correctPairs = getCorrectPairs(data, language, getText);

  const [selectedNumber, setSelectedNumber] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [result, setResult] = useState(null);

  const isPatara =
    collection && (collection.includes('patara') || collection === 'patara_oszman' || collection === 'patara_magyar');

  const handleCheck = () => {
    if (!selectedNumber || !selectedUnit || correctPairs.length === 0) {
      return;
    }

    const isCorrect = correctPairs.some(
      (pair) =>
        toNormalizedText(selectedNumber) === toNormalizedText(pair.number) &&
        toNormalizedText(selectedUnit.value) === toNormalizedText(pair.unit)
    );

    setResult(isCorrect ? 'correct' : 'wrong');
  };

  const resetSelection = () => {
    setSelectedNumber(null);
    setSelectedUnit(null);
    setResult(null);
  };

  return (
    <>
      {isPatara && (
        <ThemeProvider story="patara">
          <PataraNavbar currentLanguage={language} />
        </ThemeProvider>
      )}

      <div className={`${isPatara ? 'min-h-[calc(100vh-64px)]' : 'min-h-screen'} flex items-start justify-center p-4 ${isPatara ? '' : 'bg-pri'}`}>
        <div className="max-w-6xl w-full">
          <div className="px-4 py-8 md:p-12">
            <h1 className="h1 text-sec">{title}</h1>

            {text && (
              <div className="mb-8">
                <p className="text-[1.2rem] md:text-[1.35rem] text-sec leading-relaxed font-semibold">{text}</p>
              </div>
            )}

            {data.story && (
              <div className="mb-8">
                <StoryBox
                  story={typeof data.story === 'string' ? data.story : data.story?.[language] || ''}
                  title={typeof data.storytitle === 'string' ? data.storytitle : data.storytitle?.[language] || ''}
                />
              </div>
            )}

            {question && (
              <div className="mb-6">
                <p className="text-[1.2rem] md:text-[1.35rem] text-sec leading-relaxed font-semibold">{question}</p>
              </div>
            )}

            {numberOptions.length > 0 && unitOptions.length > 0 ? (
              <div className="space-y-8 mb-8">
                <div>
                  <h2 className="text-base font-semibold text-stone-700 mb-3">
                    {language === 'hu' ? 'Számok' : language === 'de' ? 'Zahlen' : 'Numbers'}
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {numberOptions.map((numberOption) => {
                      const value = String(numberOption);
                      const isSelected = selectedNumber === value;

                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => {
                            setSelectedNumber(value);
                            setResult(null);
                          }}
                          className={`rounded-xl border px-5 py-3 text-lg font-bold transition-all ${
                            isSelected
                              ? 'border-amber-500 bg-amber-100 text-amber-900'
                              : 'border-stone-300 bg-white text-stone-700 hover:border-amber-400'
                          }`}
                        >
                          {value}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h2 className="text-base font-semibold text-stone-700 mb-3">
                    {language === 'hu' ? 'Mértékegységek' : language === 'de' ? 'Maßeinheiten' : 'Measurement units'}
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {unitOptions.map((unitOption) => {
                      const isSelected = selectedUnit?.id === unitOption.id;

                      return (
                        <button
                          key={unitOption.id}
                          type="button"
                          onClick={() => {
                            setSelectedUnit(unitOption);
                            setResult(null);
                          }}
                          className={`rounded-xl border px-5 py-3 text-base font-semibold transition-all ${
                            isSelected
                              ? 'border-amber-500 bg-amber-100 text-amber-900'
                              : 'border-stone-300 bg-white text-stone-700 hover:border-amber-400'
                          }`}
                        >
                          {unitOption.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCheck}
                    disabled={!selectedNumber || !selectedUnit || correctPairs.length === 0}
                    className="rounded-xl bg-amber-600 px-6 py-3 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-amber-700 transition-colors"
                  >
                    {language === 'hu' ? 'Ellenőrzés' : language === 'de' ? 'Antwort prüfen' : 'Check answer'}
                  </button>

                  <button
                    type="button"
                    onClick={resetSelection}
                    className="rounded-xl border border-stone-300 px-6 py-3 text-stone-700 font-semibold hover:bg-stone-100 transition-colors"
                  >
                    {language === 'hu' ? 'Újrakezdés' : language === 'de' ? 'Zurücksetzen' : 'Reset'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-stone-100 border border-stone-300 rounded-xl p-6 mb-8 text-stone-700">
                {language === 'hu'
                  ? 'Ehhez a mérés feladathoz hiányoznak az opciók.'
                  : language === 'de'
                    ? 'Für diese Messaufgabe fehlen die Optionen.'
                    : 'Options are missing for this measurement task.'}
              </div>
            )}

            {result && (
              <div className={`rounded-xl border p-5 mb-8 ${result === 'correct' ? 'success-feedback' : 'border-rose-300 bg-rose-50 text-rose-800'}`}>
                <p className="font-semibold">{result === 'correct' ? successText : errorText}</p>
              </div>
            )}

            <div className="text-center mb-8">
              {result === 'correct' && (
                <Link
                  href={`/${language}/${collection}/${data.order + 1}`}
                  className="inline-block px-8 py-4 bg-succ text-white rounded-xl hover:bg-opacity-90 transition-all duration-200 text-lg font-semibold"
                >
                  {language === 'hu' ? 'Tovább ->' : language === 'de' ? 'Weiter ->' : 'Continue ->'}
                </Link>
              )}
            </div>

            <PageNavigation data={data} language={language} collection={collection} showPrevious={true} showHome={true} />
          </div>
        </div>
      </div>
    </>
  );
}
