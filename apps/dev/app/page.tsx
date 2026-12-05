'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase-client'
import { signInAsDriver, signInAsRider, signInAsAdmin, verifyOTP, signOut } from '@/lib/auth'
import Link from 'next/link'

interface Session {
  user: any
  role: string
}

export default function Landing() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [showOTPInput, setShowOTPInput] = useState(false)
  const [otpPhone, setOtpPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    checkSession()
  }, [])

  async function checkSession() {
    try {
      const { data } = await supabase.auth.getSession()
      if (data.session?.user) {
        const role = data.session.user.user_metadata?.role || 'unknown'
        setSession({ user: data.session.user, role })
      }
    } catch (err) {
      console.error('Failed to check session:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSignInDriver() {
    setError('')
    setMessage('')
    setLoading(true)
    try {
      await signInAsDriver()
      setShowOTPInput(true)
      setOtpPhone('+2348012345678')
      setMessage('OTP sent to driver phone. Use 123456 for testing.')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSignInRider() {
    setError('')
    setMessage('')
    setLoading(true)
    try {
      await signInAsRider()
      setShowOTPInput(true)
      setOtpPhone('+2348012345679')
      setMessage('OTP sent to rider phone. Use 123456 for testing.')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSignInAdmin() {
    setError('')
    setMessage('')
    setLoading(true)
    try {
      await signInAsAdmin()
      await checkSession()
      setShowOTPInput(false)
      setMessage('Signed in as admin')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyOTP() {
    if (!otp.trim()) {
      setError('Please enter OTP')
      return
    }

    setError('')
    setLoading(true)
    try {
      await verifyOTP(otpPhone, otp)
      await checkSession()
      setShowOTPInput(false)
      setOtp('')
      setMessage(`Successfully signed in as ${otpPhone === '+2348012345678' ? 'driver' : 'rider'}`)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSignOut() {
    setError('')
    setLoading(true)
    try {
      await signOut()
      setSession(null)
      setMessage('Signed out successfully')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  if (loading && !session) {
    return <div className="container p-20 text-center">Loading...</div>
  }

  return (
    <>
      <div className="header">
        <h1>🚗 ZOLU Developer Hub</h1>
        <p>Test console for Driver, Rider, and Admin apps</p>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}

        {session ? (
          <>
            <div className="section">
              <h2>Current Session</h2>
              <p>
                <strong>Identity:</strong> {session.user.phone || session.user.email}
              </p>
              <p>
                <strong>Role:</strong> <span className="badge info">{session.role}</span>
              </p>

              <div className="nav mt-20">
                <Link href="/driver">Driver Console</Link>
                <Link href="/rider">Rider Console</Link>
                <Link href="/admin">Admin Console</Link>
                <Link href="/fee">Fee Calculator</Link>
                <Link href="/stabilisation">Stabilisation Simulator</Link>
                <Link href="/environment">Environment</Link>
              </div>

              <button onClick={handleSignOut} className="mt-20">
                Sign Out & Switch
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="section">
              <h2>Sign In as Test User</h2>
              <p>Select a test account to sign in and access the console.</p>

              {!showOTPInput ? (
                <div className="grid">
                  <div className="card">
                    <h4>🚗 Test Driver</h4>
                    <p>Phone: +2348012345678</p>
                    <p style={{ fontSize: '0.9em', color: '#666' }}>
                      Access: Driver Console, Offers, Documents
                    </p>
                    <button onClick={handleSignInDriver} disabled={loading} className="mt-10">
                      {loading ? 'Signing in...' : 'Sign In as Driver'}
                    </button>
                  </div>

                  <div className="card">
                    <h4>👤 Test Rider</h4>
                    <p>Phone: +2348012345679</p>
                    <p style={{ fontSize: '0.9em', color: '#666' }}>
                      Access: Rider Console, Trip History
                    </p>
                    <button onClick={handleSignInRider} disabled={loading} className="mt-10">
                      {loading ? 'Signing in...' : 'Sign In as Rider'}
                    </button>
                  </div>

                  <div className="card">
                    <h4>🔐 Test Admin</h4>
                    <p>Email: admin@demo.openride</p>
                    <p style={{ fontSize: '0.9em', color: '#666' }}>
                      Access: Admin Console, Approvals
                    </p>
                    <button onClick={handleSignInAdmin} disabled={loading} className="mt-10">
                      {loading ? 'Signing in...' : 'Sign In as Admin'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="section">
                  <h3>Verify OTP</h3>
                  <p>Enter the OTP sent to {otpPhone}</p>
                  <p style={{ fontSize: '0.9em', color: '#666' }}>For testing, use: 123456</p>

                  <div className="form-group mt-10">
                    <label>One-Time Password</label>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="123456"
                      disabled={loading}
                      maxLength={6}
                    />
                  </div>

                  <div className="flex gap-10 mt-10">
                    <button onClick={handleVerifyOTP} disabled={loading}>
                      {loading ? 'Verifying...' : 'Verify OTP'}
                    </button>
                    <button
                      onClick={() => {
                        setShowOTPInput(false)
                        setOtp('')
                        setError('')
                      }}
                      disabled={loading}
                      className="secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="section">
              <h2>Public Tools</h2>
              <p>These tools work without signing in:</p>
              <div className="flex gap-10 mt-10">
                <Link href="/fee">Fee Calculator</Link>
                <Link href="/stabilisation">Stabilisation Simulator</Link>
                <Link href="/environment">Environment Panel</Link>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}
