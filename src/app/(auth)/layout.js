'use client';

import { SignedOut } from '@clerk/nextjs';
import AuthWrapper from '../auth/AuthWrapper';

export default function AuthLayout({ children }) {
  return (
    <SignedOut>
      <AuthWrapper>
        {children}
      </AuthWrapper>
    </SignedOut>
  );
}
