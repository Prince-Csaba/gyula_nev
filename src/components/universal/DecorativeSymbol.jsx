'use client';

export default function DecorativeSymbol({ collection, className = '' }) {
  const baseClass = className || 'text-amber-600 h-6 w-6';

  if (collection === 'patara_oszman') {
    return (
      <svg
        viewBox="0 0 24 24"
        className={baseClass}
        aria-hidden="true"
        focusable="false"
      >
        <path
          fill="currentColor"
          d="M14.5 2.5a9.5 9.5 0 1 0 0 19 8.5 8.5 0 1 1 0-19z"
        />
      </svg>
    );
  }

  if (collection === 'patara_magyar') {
    return (
      <svg
        viewBox="0 0 24 24"
        className={baseClass}
        aria-hidden="true"
        focusable="false"
      >
        <path
          fill="currentColor"
          d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className={baseClass}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M12 2.5l2.3 5.4 5.9.5-4.5 3.9 1.4 5.8L12 14.9 6.9 18.1l1.4-5.8-4.5-3.9 5.9-.5z"
      />
    </svg>
  );
}
