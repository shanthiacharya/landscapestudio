'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { UnifiedLandscapeStudio } from '../components/UnifiedLandscapeStudio';

export default function BuilderPage() {
  const router = useRouter();

  return (
    <UnifiedLandscapeStudio onBackToHome={() => router.push('/')} />
  );
}
