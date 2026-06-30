'use client';

import { usePathname } from 'next/navigation';
import PataraNavbar from './PataraNavbar';

export default function ConditionalPataraNavbar({ currentLanguage }) {
  const pathname = usePathname() || '';
  const basePath = `/${currentLanguage}`;

  const allowedPaths = new Set([
    basePath,
    `${basePath}/programs`,
    `${basePath}/map`,
    `${basePath}/characters`,
    `${basePath}/kaland`,
    `${basePath}/tajekoztato`
  ]);

  const normalizedPath = pathname.length > 1 && pathname.endsWith('/')
    ? pathname.slice(0, -1)
    : pathname;

  if (!allowedPaths.has(normalizedPath)) {
    return null;
  }

  return <PataraNavbar currentLanguage={currentLanguage} />;
}
