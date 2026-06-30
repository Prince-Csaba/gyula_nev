'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Package2, X, XCircle } from 'lucide-react';

const INVENTORY_BUTTON_IMAGE = '/images/characters/tarisznya.jpg';
const INVENTORY_TRIGGER_LABEL = {
  hu: 'Tarisznya',
  en: 'Bag'
};
const INVENTORY_PANEL_TITLE = {
  hu: 'Tarisznya tartalma',
  en: 'Bag contents'
};

const DEFAULT_CORRECT_TEXT = {
  hu: 'Helyes választás.',
  en: 'Correct choice.'
};

const DEFAULT_INCORRECT_TEXT = {
  hu: 'Ez nem a helyes tárgy.',
  en: 'This is not the correct item.'
};

function getLocalizedValue(value, language, fallback = '') {
  if (value == null) return fallback;
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    return value[language] || value.hu || value.en || fallback;
  }
  return fallback;
}

function getInventoryItems(inventory, inventoryItems) {
  if (Array.isArray(inventoryItems)) {
    return inventoryItems.slice(0, 4);
  }

  if (Array.isArray(inventory?.items)) {
    return inventory.items.slice(0, 4);
  }

  if (Array.isArray(inventory?.entries)) {
    return inventory.entries.slice(0, 4);
  }

  return [];
}

export default function Inventory({
  inventory,
  inventoryItems,
  language = 'hu',
  position = 'fixed',
  onValidationChange
}) {
  const items = useMemo(() => getInventoryItems(inventory, inventoryItems), [inventory, inventoryItems]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const triggerLabel = getLocalizedValue(INVENTORY_TRIGGER_LABEL, language, INVENTORY_TRIGGER_LABEL.en);
  const panelTitle = getLocalizedValue(INVENTORY_PANEL_TITLE, language, INVENTORY_PANEL_TITLE.en);
  const wrapperPositionClasses =
    position === 'absolute'
      ? 'absolute bottom-5 right-1 z-50 pointer-events-none'
      : 'fixed bottom-5 right-5 z-50 pointer-events-none';

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelect = (item, index) => {
    const isCorrect = Boolean(item?.correct || item?.isCorrect || item?.right);
    const itemId = item?.id ?? item?.name ?? index;

    setSelectedItemId(itemId);
    setFeedback({
      type: isCorrect ? 'correct' : 'incorrect',
      text: isCorrect
        ? getLocalizedValue(item?.correctFeedback, language, DEFAULT_CORRECT_TEXT[language] || DEFAULT_CORRECT_TEXT.en)
        : getLocalizedValue(item?.incorrectFeedback, language, DEFAULT_INCORRECT_TEXT[language] || DEFAULT_INCORRECT_TEXT.en)
    });

    if (isCorrect && typeof onValidationChange === 'function') {
      onValidationChange(true);
    }
  };

  const panelClasses = 'w-[min(92vw,340px)]';

  return (
    <div className={wrapperPositionClasses}>
      <AnimatePresence initial={false} mode="wait">
        {!isOpen ? (
          <motion.button
            key="inventory-button"
            type="button"
            onClick={() => setIsOpen(true)}
            initial={{ opacity: 0, scale: 0.85, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 10 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto flex w-24 flex-col items-center rounded-2xl border-4 border-amber-400 bg-white p-2 shadow-lg transition-all duration-200 hover:scale-105 hover:border-amber-600 hover:shadow-xl md:w-28"
            aria-label={triggerLabel}
            title={triggerLabel}
          >
            <div className="h-20 w-full overflow-hidden rounded-xl md:h-24">
              <img
                src={INVENTORY_BUTTON_IMAGE}
                alt={language === 'hu' ? 'Tarisznya' : language === 'de' ? 'Tasche' : 'Bag'}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="mt-2 text-center text-xs font-semibold text-stone-700">
              {triggerLabel}
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="inventory-panel"
            initial={{ opacity: 0, scale: 0.92, x: 16, y: 16 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, x: 16, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className={`pointer-events-auto overflow-hidden rounded-3xl border border-amber-200 bg-white/95 shadow-2xl backdrop-blur-xl ${panelClasses}`}
            style={{ transformOrigin: 'bottom right' }}
          >
            <div className="flex flex-col">
              <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <Package2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-stone-800">{panelTitle}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-full p-2 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-700"
                  aria-label={language === 'hu' ? 'Tarisznya bezárása' : language === 'de' ? 'Tasche schließen' : 'Close bag'}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="max-h-[min(52vh,320px)] overflow-y-auto px-4 py-3">
                {feedback && (
                  <div
                    className={`mb-3 flex items-start gap-2 rounded-2xl border px-3 py-2 text-sm font-medium ${
                      feedback.type === 'correct'
                        ? 'success-feedback'
                        : 'error-feedback'
                    }`}
                  >
                    {feedback.type === 'correct' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <span>{feedback.text}</span>
                  </div>
                )}

                {items.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {items.map((item, index) => {
                      const itemId = item?.id ?? item?.name ?? index;
                      const isSelected = selectedItemId === itemId;

                      return (
                        <button
                          key={itemId}
                          type="button"
                          onClick={() => handleSelect(item, index)}
                          className={`group overflow-hidden rounded-2xl border p-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                            isSelected ? 'border-amber-400 ring-2 ring-amber-300' : 'border-stone-200 bg-white'
                          }`}
                        >
                          <div className="flex h-full min-h-24 flex-col items-center justify-center gap-2">
                            {item?.image ? (
                              <div className="relative h-14 w-14 overflow-hidden rounded-xl bg-stone-50">
                                <img
                                  src={item.image}
                                  alt={getLocalizedValue(item?.name, language, item?.name || 'Item')}
                                  className="h-full w-full object-cover"
                                  onError={(event) => {
                                    event.currentTarget.style.display = 'none';
                                  }}
                                />
                              </div>
                            ) : (
                              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-50 text-2xl">
                                {getLocalizedValue(item?.emoji, language, '🧭')}
                              </div>
                            )}

                            <div className="w-full text-center">
                              <div className="text-sm font-semibold text-stone-800">
                                {getLocalizedValue(item?.name, language, `Item ${index + 1}`)}
                              </div>
                              {item?.hint && (
                                <div className="mt-0.5 text-[11px] text-stone-500">
                                  {getLocalizedValue(item.hint, language, '')}
                                </div>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex min-h-24 items-center justify-center rounded-2xl border border-dashed border-stone-200 bg-stone-50 px-4 py-6 text-center text-sm text-stone-500">
                    {language === 'hu'
                      ? 'Ehhez a jelenethez még nincsenek leltár tárgyak megadva.'
                      : language === 'de'
                        ? 'Für diese Szene wurden noch keine Inventargegenstände festgelegt.'
                        : 'No inventory items have been set for this scene yet.'}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}