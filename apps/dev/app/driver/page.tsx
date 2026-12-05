'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase-client'
import Link from 'next/link'

export default function DriverConsole() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [offers, setOffers] = useState<any[]>([])
  const [documents, setDocuments] = useState<any[]>([])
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
      if (role !== 'driver') {
        setError('Unauthorized: This page is for drivers only')
        return
      }

      setUser(user)
      await loadOffers(user.id)
      await loadDocuments(user.phone || user.email || '')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  async function loadOffers(driverId: string) {
    try {
      const { data, error } = await supabase
        .from('offers')
        .select('*')
        .eq('status', 'pending')
        .limit(10)

      if (error) throw error
      setOffers(data || [])
    } catch (err) {
      console.error('Failed to load offers:', err)
    }
  }

  async function loadDocuments(driverPhone: string) {
    try {
      const { data, error } = await supabase
        .from('document_verifications')
        .select('*')
        .eq('driver_phone', driverPhone)

      if (error) throw error
      setDocuments(data || [])
    } catch (err) {
      console.error('Failed to load documents:', err)
    }
  }

  if (loading) return <div className="container p-20 text-center">Loading...</div>

  if (error) {
    return (
      <>
        <div className="header">
          <h1>🚗 Driver Console</h1>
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
        <h1>🚗 Driver Console</h1>
        <div className="nav">
          <Link href="/">Home</Link>
          <Link href="/environment">Environment</Link>
        </div>
      </div>

      <div className="container">
        <div className="section">
          <h2>Driver Information</h2>
          <p>
            <strong>Phone:</strong> {user.phone || 'N/A'}
          </p>
          <p>
            <strong>Email:</strong> {user.email || 'N/A'}
          </p>
        </div>

        <div className="section">
          <h2>Pending Offers ({offers.length})</h2>
          {offers.length === 0 ? (
            <p style={{ color: '#666' }}>No pending offers at the moment.</p>
          ) : (
            <div className="grid">
              {offers.map((offer) => (
                <div key={offer.id} className="card">
                  <h4>Offer #{offer.id.substring(0, 8)}</h4>
                  <p>
                    <strong>Fare:</strong> ₦{offer.fare_amount}
                  </p>
                  <p>
                    <strong>Pickup:</strong> {offer.pickup_location}
                  </p>
                  <p>
                    <strong>Dropoff:</strong> {offer.dropoff_location}
                  </p>
                  <p>
                    <strong>Created:</strong>{' '}
                    {new Date(offer.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="section">
          <h2>Document Status</h2>
          {documents.length === 0 ? (
            <p style={{ color: '#666' }}>No documents uploaded yet.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ textAlign: 'left', padding: '10px' }}>Document Type</th>
                  <th style={{ textAlign: 'left', padding: '10px' }}>Status</th>
                  <th style={{ textAlign: 'left', padding: '10px' }}>Uploaded</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '10px' }}>{doc.document_type}</td>
                    <td style={{ padding: '10px' }}>
                      <span
                        className={`badge ${
                          doc.status === 'verified'
                            ? 'success'
                            : doc.status === 'pending'
                            ? 'warning'
                            : 'error'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td style={{ padding: '10px' }}>
                      {new Date(doc.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  )
}
