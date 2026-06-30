'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CharacterProvider } from '../../contexts/CharacterContext';
import { useAuth } from '../../contexts/CentralAuthContext';
import AdminNavbar from '../../components/AdminNavbar';

export default function AdminLayout({ children }) {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      const nextPath = pathname || '/admin';
      router.replace(`/login?next=${encodeURIComponent(nextPath)}`);
      return;
    }

    if (!isAdmin()) {
      router.replace('/');
    }
  }, [loading, user, isAdmin, router, pathname]);

  if (loading || !user || !isAdmin()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <CharacterProvider>
      <AdminNavbar />
      {children}
    </CharacterProvider>
  );
}