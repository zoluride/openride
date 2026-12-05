'use client'

import { useEffect, ReactNode } from 'react'

interface ClientGuardProps {
  children: ReactNode
}

export function ClientGuard({ children }: ClientGuardProps) {
  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    
    if (!supabaseUrl.includes('127.0.0.1') && !supabaseUrl.includes('localhost')) {
      throw new Error(
        `[ZOLU Dev Hub] Supabase URL must be local (127.0.0.1 or localhost). Got: ${supabaseUrl}`
      );
    }

    if (process.env.NODE_ENV === 'production') {
      throw new Error('[ZOLU Dev Hub] Dev Hub refuses to run in NODE_ENV=production');
    }
  }, [])

  return <>{children}</>;
}
