"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { signOutUser } from '@/services/auth';

export function LogoutClient() {
  const router = useRouter();

  useEffect(() => {
    void (async () => {
      try {
        await signOutUser();
        toast.success('Signed out');
      } finally {
        router.replace('/login');
      }
    })();
  }, [router]);

  return <div className="flex min-h-screen items-center justify-center text-white/60">Signing you out…</div>;
}