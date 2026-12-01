'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { BookNowAdminState, BookNowLandingSnapshot } from '@/types';
import { BookNowLandingView } from './BookNowLandingView';

interface BookNowClientPageProps {
  publishedSnapshot: BookNowLandingSnapshot;
}

export function BookNowClientPage({ publishedSnapshot }: BookNowClientPageProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const wantsDraftPreview = searchParams.get('preview') === 'draft';
  const [snapshot, setSnapshot] = useState<BookNowLandingSnapshot>(publishedSnapshot);
  const [isDraftPreview, setIsDraftPreview] = useState(false);

  useEffect(() => {
    setSnapshot(publishedSnapshot);
  }, [publishedSnapshot]);

  useEffect(() => {
    if (!wantsDraftPreview) {
      setIsDraftPreview(false);
      return;
    }

    let cancelled = false;
    async function loadAdminDraft() {
      try {
        const res = await api.get<{ success: boolean; data: BookNowAdminState }>('/admin/book-now');
        if (!cancelled && res.data?.data?.draft) {
          setSnapshot(res.data.data.draft);
          setIsDraftPreview(true);
        }
      } catch {
        // Unauthorized or unauthenticated visitors remain strictly on published content
        if (!cancelled) {
          setIsDraftPreview(false);
          setSnapshot(publishedSnapshot);
        }
      }
    }
    loadAdminDraft();
    return () => {
      cancelled = true;
    };
  }, [wantsDraftPreview, publishedSnapshot]);

  return (
    <BookNowLandingView
      snapshot={snapshot}
      isPreview={isDraftPreview}
      onExitPreview={() => router.push('/book-now')}
    />
  );
}
