'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase-client'
import Link from 'next/link'

export default function Environment() {
  const [user, setUser] = useState<any>(null)
  const [connected, setConnected] = useState(false)
  const [projectRef, setProjectRef] = useState('')

  useEffect(() => {
    checkConnection()
  }, [])

  async function checkConnection() {
    try {
      const { data } = await supabase.auth.getSession()
      if (data.session?.user) {
        setUser(data.session.user)
      }

      const { error } = await supabase.from('profiles').select('id').limit(1)
      setConnected(!error)

      const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
      const ref = url.includes('localhost') ? 'local' : url.split('//')[1]?.split('.')[0] || 'unknown'
      setProjectRef(ref)
    } catch (err) {
      console.error('Failed to check connection:', err)
      setConnected(false)
    }
  }

  const getPortLink = (port: number, label: string) => {
    if (typeof window === 'undefined') return label

    const protocol = window.location.protocol
    const hostname = window.location.hostname
    const url = `${protocol}//${hostname}:${port}`

    return (
      <a href={url} target="_blank" rel="noopener noreferrer">
        {label} ({port})
      </a>
    )
  }

  return (
    <>
      <div className="header">
        <h1>⚙️ Environment Panel</h1>
        <div className="nav">
          <Link href="/">Home</Link>
        </div>
      </div>

      <div className="container">
        <div className="section">
          <h2>Supabase Configuration</h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px',
            }}
          >
            <div className="card">
              <h4>Project URL</h4>
              <p
                style={{
                  fontSize: '0.9em',
                  fontFamily: 'monospace',
                  wordBreak: 'break-all',
                  color: '#0F4D3A',
                }}
              >
                {process.env.NEXT_PUBLIC_SUPABASE_URL || 'Not configured'}
              </p>
            </div>

            <div className="card">
              <h4>Project Ref</h4>
              <p
                style={{
                  fontSize: '1.2em',
                  fontWeight: 'bold',
                  color: '#0F4D3A',
                }}
              >
                {projectRef}
              </p>
            </div>

            <div className="card">
              <h4>Connection Status</h4>
              <p
                style={{
                  fontSize: '1.2em',
                  fontWeight: 'bold',
                  color: connected ? '#388e3c' : '#d32f2f',
                }}
              >
                {connected ? '✓ Connected' : '✗ Disconnected'}
              </p>
            </div>
          </div>
        </div>

        <div className="section">
          <h2>Current User</h2>

          {user ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px',
              }}
            >
              <div className="card">
                <h4>Identity</h4>
                <p>{user.phone || user.email || 'Unknown'}</p>
              </div>

              <div className="card">
                <h4>Role</h4>
                <span className="badge info">
                  {user.user_metadata?.role || 'unknown'}
                </span>
              </div>

              <div className="card">
                <h4>Session Status</h4>
                <span className="badge success">Authenticated</span>
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: '15px',
                backgroundColor: '#e0f2f1',
                borderLeft: '4px solid #0F4D3A',
                borderRadius: '4px',
              }}
            >
              <strong>Not authenticated</strong> — <Link href="/">Go to Home to sign in</Link>
            </div>
          )}
        </div>

        <div className="section">
          <h2>Port Status</h2>
          <p>Developer apps running in this environment:</p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '15px',
              marginTop: '20px',
            }}
          >
            <div className="card">
              <h4>🛠️ ZOLU Dev Hub</h4>
              {getPortLink(8084, 'http://localhost:8084')}
              <p style={{ fontSize: '0.85em', color: '#666', marginTop: '5px' }}>
                (This page)
              </p>
            </div>

            <div className="card">
              <h4>🚗 Driver App</h4>
              {getPortLink(8081, 'http://localhost:8081')}
              <p style={{ fontSize: '0.85em', color: '#666', marginTop: '5px' }}>
                Expo Web
              </p>
            </div>

            <div className="card">
              <h4>👤 Rider App</h4>
              {getPortLink(8082, 'http://localhost:8082')}
              <p style={{ fontSize: '0.85em', color: '#666', marginTop: '5px' }}>
                React Native Web
              </p>
            </div>

            <div className="card">
              <h4>🔐 Admin App</h4>
              {getPortLink(8083, 'http://localhost:8083')}
              <p style={{ fontSize: '0.85em', color: '#666', marginTop: '5px' }}>
                Next.js Console
              </p>
            </div>
          </div>
        </div>

        <div className="section">
          <h2>Security Note</h2>
          <div
            style={{
              padding: '15px',
              backgroundColor: '#e0f2f1',
              borderLeft: '4px solid #0F4D3A',
              borderRadius: '4px',
            }}
          >
            <strong>🔒 This panel does NOT display API keys</strong>
            <p style={{ marginTop: '10px', fontSize: '0.9em' }}>
              The Dev Hub uses only the Supabase anon key (safe for client-side use). No service_role
              key is ever exposed in the client bundle. All privileged operations (document approvals,
              offer creation) are executed server-side with role checks.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
