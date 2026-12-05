'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase-client'
import Link from 'next/link'

export default function RiderConsole() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [trips, setTrips] = useState<any[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    checkAuth()
  }, [])

  async function checkAuth() {
    try {
      const { data } = await supabase.auth.getSession()
      const user = data.session?.user

      if (!user) {
        setError('Not authenticated')
        return
      }

      const role = user.user_metadata?.role
      if (role !== 'rider') {
        setError('Unauthorized: This page is for riders only')
        return
      }

      setUser(user)
      await loadTrips(user.id)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  async function loadTrips(riderId: string) {
    try {
      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .eq('rider_id', riderId)
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error
      setTrips(data || [])
    } catch (err) {
      console.error('Failed to load trips:', err)
    }
  }

  if (loading) return <div className="container p-20 text-center">Loading...</div>

  if (error) {
    return (
      <>
        <div className="header">
          <h1>👤 Rider Console</h1>
        </div>
        <div className="container">
          <div className="error">{error}</div>
          <Link href="/">← Back to Home</Link>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="header">
        <h1>👤 Rider Console</h1>
        <div className="nav">
          <Link href="/">Home</Link>
          <Link href="/environment">Environment</Link>
        </div>
      </div>

      <div className="container">
        <div className="section">
          <h2>Rider Information</h2>
          <p>
            <strong>Phone:</strong> {user.phone || 'N/A'}
          </p>
          <p>
            <strong>Email:</strong> {user.email || 'N/A'}
          </p>
        </div>

        <div className="section">
          <h2>Trip History ({trips.length})</h2>
          {trips.length === 0 ? (
            <p style={{ color: '#666' }}>No trips found.</p>
          ) : (
            <div className="grid">
              {trips.map((trip) => (
                <div key={trip.id} className="card">
                  <h4>Trip #{trip.id.substring(0, 8)}</h4>
                  <p>
                    <strong>Status:</strong> <span className="badge info">{trip.status}</span>
                  </p>
                  <p>
                    <strong>Fare:</strong> ₦{trip.fare_amount || 'N/A'}
                  </p>
                  <p>
                    <strong>Created:</strong>{' '}
                    {new Date(trip.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
