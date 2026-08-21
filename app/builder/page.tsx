'use client';

import React, { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { UnifiedLandscapeStudio } from '../components/UnifiedLandscapeStudio';

function BuilderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectId = searchParams.get('project_id') ?? undefined;

  return (
    <UnifiedLandscapeStudio onBackToHome={() => router.push('/')} projectId={projectId} />
  );
}

export default function BuilderPage() {
  return (
    <Suspense fallback={null}>
      <BuilderContent />
    </Suspense>
  );
}
