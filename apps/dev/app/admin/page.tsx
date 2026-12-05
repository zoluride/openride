'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase-client'
import { approveDocument, createTestOffer, getPendingDocuments } from '@/app/actions/supabase'
import Link from 'next/link'

interface PendingDocument {
  id: string
  driver_phone: string
  document_type: string
  status: string
  created_at: string
}

export default function AdminConsole() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [pendingDocs, setPendingDocs] = useState<PendingDocument[]>([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [approvingId, setApprovingId] = useState<string | null>(null)
  const [showOfferForm, setShowOfferForm] = useState(false)
  const [offerData, setOfferData] = useState({
    riderPhone: '+2348012345679',
    pickupLocation: 'Ikeja, Lagos',
    dropoffLocation: 'Victoria Island, Lagos',
    fareAmount: '5000',
  })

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
      if (role !== 'admin') {
        setError('Unauthorized: This page is for admins only')
        return
      }

      setUser(user)
      await loadPendingDocuments()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  async function loadPendingDocuments() {
    try {
      const result = await getPendingDocuments()
      if (result.success) {
        setPendingDocs(result.documents || [])
      } else {
        setError(result.error || 'Failed to load documents')
      }
    } catch (err) {
      console.error('Failed to load documents:', err)
    }
  }

  async function handleApproveDocument(driverPhone: string, docType: string) {
    setApprovingId(`${driverPhone}-${docType}`)
    try {
      const result = await approveDocument(
        driverPhone,
        docType as 'id_proof' | 'driver_license' | 'vehicle_inspection' | 'insurance'
      )

      if (result.success) {
        setMessage(`Document approved: ${docType}`)
        await loadPendingDocuments()
      } else {
        setError(result.error || 'Failed to approve document')
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setApprovingId(null)
    }
  }

  async function handleCreateOffer() {
    try {
      setError('')
      setMessage('')

      const result = await createTestOffer(
        offerData.riderPhone,
        offerData.pickupLocation,
        offerData.dropoffLocation,
        parseFloat(offerData.fareAmount)
      )

      if (result.success) {
        setMessage(`Offer created: ${result.offer?.id}`)
        setShowOfferForm(false)
        setOfferData({
          riderPhone: '+2348012345679',
          pickupLocation: 'Ikeja, Lagos',
          dropoffLocation: 'Victoria Island, Lagos',
          fareAmount: '5000',
        })
      } else {
        setError(result.error || 'Failed to create offer')
      }
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (loading) return <div className="container p-20 text-center">Loading...</div>

  if (error && !user) {
    return (
      <>
        <div className="header">
          <h1>🔐 Admin Console</h1>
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
        <h1>🔐 Admin Console</h1>
        <div className="nav">
          <Link href="/">Home</Link>
          <Link href="/environment">Environment</Link>
        </div>
      </div>

      <div className="container">
        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}

        <div className="section">
          <h2>Admin Information</h2>
          <p>
            <strong>Email:</strong> {user.email || 'N/A'}
          </p>
        </div>

        <div className="section">
          <h2>Create Test Offer</h2>
          <button onClick={() => setShowOfferForm(!showOfferForm)} className="secondary mb-20">
            {showOfferForm ? 'Cancel' : '+ Create Offer'}
          </button>

          {showOfferForm && (
            <div
              style={{
                padding: '20px',
                backgroundColor: '#f9f9f9',
                borderRadius: '4px',
                marginBottom: '20px',
              }}
            >
              <div className="form-group">
                <label>Rider Phone</label>
                <input
                  type="text"
                  value={offerData.riderPhone}
                  onChange={(e) =>
                    setOfferData({ ...offerData, riderPhone: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Pickup Location</label>
                <input
                  type="text"
                  value={offerData.pickupLocation}
                  onChange={(e) =>
                    setOfferData({ ...offerData, pickupLocation: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Dropoff Location</label>
                <input
                  type="text"
                  value={offerData.dropoffLocation}
                  onChange={(e) =>
                    setOfferData({ ...offerData, dropoffLocation: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Fare Amount (₦)</label>
                <input
                  type="number"
                  value={offerData.fareAmount}
                  onChange={(e) => setOfferData({ ...offerData, fareAmount: e.target.value })}
                />
              </div>

              <button onClick={handleCreateOffer}>Create Offer</button>
            </div>
          )}
        </div>

        <div className="section">
          <h2>Pending Document Approvals ({pendingDocs.length})</h2>
          {pendingDocs.length === 0 ? (
            <p style={{ color: '#666' }}>No pending documents.</p>
          ) : (
            <div
              style={{
                overflowX: 'auto',
              }}
            >
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #ddd', backgroundColor: '#f5f5f5' }}>
                    <th style={{ textAlign: 'left', padding: '12px' }}>Driver Phone</th>
                    <th style={{ textAlign: 'left', padding: '12px' }}>Document Type</th>
                    <th style={{ textAlign: 'left', padding: '12px' }}>Status</th>
                    <th style={{ textAlign: 'left', padding: '12px' }}>Uploaded</th>
                    <th style={{ textAlign: 'left', padding: '12px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingDocs.map((doc) => (
                    <tr key={doc.id} style={{ borderBottom: '1px solid #ddd' }}>
                      <td style={{ padding: '12px' }}>{doc.driver_phone}</td>
                      <td style={{ padding: '12px' }}>{doc.document_type}</td>
                      <td style={{ padding: '12px' }}>
                        <span className="badge warning">{doc.status}</span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {new Date(doc.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <button
                          onClick={() => handleApproveDocument(doc.driver_phone, doc.document_type)}
                          disabled={approvingId === `${doc.driver_phone}-${doc.document_type}`}
                          style={{ padding: '6px 12px', fontSize: '0.9em' }}
                        >
                          {approvingId === `${doc.driver_phone}-${doc.document_type}`
                            ? 'Approving...'
                            : 'Approve'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
