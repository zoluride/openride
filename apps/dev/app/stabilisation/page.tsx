'use client'

import { useState } from 'react'
import { formatNaira } from '@/lib/fee-calculator'
import { calculateStabilisation as calcStab } from '@/lib/stabilisation'
import Link from 'next/link'

export default function StabilisationSimulator() {
  const [earnings, setEarnings] = useState(15000)
  const [hoursOnline, setHoursOnline] = useState(10)
  const [tripsCompleted, setTripsCompleted] = useState(8)
  const [acceptanceRate, setAcceptanceRate] = useState(60)

  const result = calcStab({
    earnings,
    hoursOnline,
    tripsCompleted,
    acceptanceRate,
  })

  return (
    <>
      <div className="header">
        <h1>🎯 Stabilisation Simulator</h1>
        <div className="nav">
          <Link href="/">Home</Link>
          <Link href="/environment">Environment</Link>
        </div>
      </div>

      <div className="container">
        <div className="section">
          <h2>Stabilisation Eligibility</h2>
          <p>
            Check if a driver qualifies for the stabilisation bonus. Drivers with earnings below
            ₦20,000 may receive a bonus up to ₦3,000.
          </p>

          <div className="grid">
            <div className="form-group">
              <label>Total Earnings (₦)</label>
              <input
                type="number"
                value={earnings}
                onChange={(e) => setEarnings(Math.max(0, parseFloat(e.target.value) || 0))}
                min="0"
                step="1000"
              />
            </div>

            <div className="form-group">
              <label>Hours Online</label>
              <input
                type="number"
                value={hoursOnline}
                onChange={(e) => setHoursOnline(Math.max(0, parseFloat(e.target.value) || 0))}
                min="0"
                step="1"
              />
            </div>

            <div className="form-group">
              <label>Trips Completed</label>
              <input
                type="number"
                value={tripsCompleted}
                onChange={(e) => setTripsCompleted(Math.max(0, parseFloat(e.target.value) || 0))}
                min="0"
                step="1"
              />
            </div>

            <div className="form-group">
              <label>Acceptance Rate (%)</label>
              <input
                type="number"
                value={acceptanceRate}
                onChange={(e) =>
                  setAcceptanceRate(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))
                }
                min="0"
                max="100"
                step="1"
              />
            </div>
          </div>
        </div>

        <div className="section">
          <h2>Results</h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '20px',
            }}
          >
            <div className="card">
              <h4>Eligible</h4>
              <p
                style={{
                  fontSize: '1.5em',
                  fontWeight: 'bold',
                  color: result.eligible ? '#388e3c' : '#d32f2f',
                }}
              >
                {result.eligible ? '✓ Yes' : '✗ No'}
              </p>
              {result.reason && <p style={{ fontSize: '0.9em', color: '#666' }}>{result.reason}</p>}
            </div>

            <div className="card">
              <h4>Shortfall (₦)</h4>
              <p style={{ fontSize: '1.5em', fontWeight: 'bold' }}>
                {formatNaira(result.shortfall)}
              </p>
              <p style={{ fontSize: '0.9em', color: '#666' }}>
                Amount below ₦20,000 floor
              </p>
            </div>

            <div className="card">
              <h4>Stabilisation Bonus (₦)</h4>
              <p style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#0F4D3A' }}>
                {formatNaira(result.bonus)}
              </p>
              <p style={{ fontSize: '0.9em', color: '#666' }}>
                Capped at ₦3,000
              </p>
            </div>

            <div className="card">
              <h4>Total Driver Payout (₦)</h4>
              <p style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#388e3c' }}>
                {formatNaira(result.totalPayout)}
              </p>
              <p style={{ fontSize: '0.9em', color: '#666' }}>
                Earnings + Bonus
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: '30px',
              padding: '15px',
              backgroundColor: '#fff3e0',
              borderLeft: '4px solid #f57c00',
              borderRadius: '4px',
            }}
          >
            <strong>Requirements:</strong>
            <ul style={{ marginTop: '10px', marginLeft: '20px' }}>
              <li>Minimum 10 hours online</li>
              <li>Minimum 8 trips completed</li>
              <li>Minimum 60% acceptance rate</li>
              <li>Earnings below ₦20,000 (minimum floor)</li>
              <li>Maximum 5 uses per calendar month</li>
            </ul>
          </div>
        </div>

        <div className="section">
          <h2>How It Works</h2>
          <div
            style={{
              backgroundColor: '#f9f9f9',
              padding: '15px',
              borderRadius: '4px',
              lineHeight: '1.8',
            }}
          >
            <p>
              <strong>Eligibility:</strong> A driver must meet all minimum requirements (hours, trips,
              acceptance rate) to qualify.
            </p>
            <p style={{ marginTop: '10px' }}>
              <strong>Shortfall Calculation:</strong> Shortfall = max(0, ₦20,000 - Total Earnings)
            </p>
            <p style={{ marginTop: '10px' }}>
              <strong>Bonus Calculation:</strong> Bonus = min(Shortfall, ₦3,000)
            </p>
            <p style={{ marginTop: '10px' }}>
              <strong>Example:</strong> If a driver earned ₦15,000 and meets all requirements, the shortfall
              is ₦5,000, but the bonus is capped at ₦3,000. Total payout = ₦15,000 + ₦3,000 = ₦18,000.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
