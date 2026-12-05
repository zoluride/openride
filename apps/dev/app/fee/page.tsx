'use client'

import { useState } from 'react'
import { calculateFee, formatNaira } from '@/lib/fee-calculator'
import Link from 'next/link'

export default function FeeCalculator() {
  const [grossAmount, setGrossAmount] = useState(7000)

  const { fee, driverAmount } = calculateFee(grossAmount)

  const testCases = [
    { gross: 3999, expectedFee: 0 },
    { gross: 4000, expectedFee: 0 },
    { gross: 7000, expectedFee: 750 },
    { gross: 10000, expectedFee: 1500 },
    { gross: 13000, expectedFee: 1500 },
  ]

  return (
    <>
      <div className="header">
        <h1>💰 Fee Calculator</h1>
        <div className="nav">
          <Link href="/">Home</Link>
          <Link href="/environment">Environment</Link>
        </div>
      </div>

      <div className="container">
        <div className="section">
          <h2>Calculate Platform Fee</h2>
          <p>
            Enter the gross trip amount to calculate the platform fee and driver payout.
          </p>

          <div className="form-group mt-20">
            <label>Gross Amount (₦)</label>
            <input
              type="number"
              value={grossAmount}
              onChange={(e) => setGrossAmount(Math.max(0, parseFloat(e.target.value) || 0))}
              min="0"
              step="100"
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '20px',
              marginTop: '30px',
            }}
          >
            <div className="card">
              <h4>Gross Amount</h4>
              <p style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#0F4D3A' }}>
                {formatNaira(grossAmount)}
              </p>
            </div>

            <div className="card">
              <h4>Platform Fee (25% above ₦4,000, capped at ₦1,500)</h4>
              <p style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#d32f2f' }}>
                {formatNaira(fee)}
              </p>
            </div>

            <div className="card">
              <h4>Driver Payout</h4>
              <p style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#388e3c' }}>
                {formatNaira(driverAmount)}
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: '20px',
              padding: '12px',
              backgroundColor: '#e0f2f1',
              borderLeft: '4px solid #0F4D3A',
              borderRadius: '4px',
            }}
          >
            <strong>Formula:</strong> If gross ≤ ₦4,000: Fee = ₦0 | If gross &gt; ₦4,000: Fee = 25% ×
            (gross - ₦4,000), capped at ₦1,500
          </div>
        </div>

        <div className="section">
          <h2>Test Cases</h2>
          <p>Verify the calculator with these known test cases:</p>

          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #ddd', backgroundColor: '#f5f5f5' }}>
                <th style={{ textAlign: 'left', padding: '12px' }}>Gross Amount</th>
                <th style={{ textAlign: 'left', padding: '12px' }}>Expected Fee</th>
                <th style={{ textAlign: 'left', padding: '12px' }}>Expected Driver Payout</th>
                <th style={{ textAlign: 'left', padding: '12px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {testCases.map((testCase) => {
                const { fee: calcFee, driverAmount: calcDriver } = calculateFee(testCase.gross)
                const passed = calcFee === testCase.expectedFee
                return (
                  <tr
                    key={testCase.gross}
                    style={{
                      borderBottom: '1px solid #ddd',
                      backgroundColor: passed ? '#e8f5e9' : '#ffebee',
                    }}
                  >
                    <td style={{ padding: '12px' }}>{formatNaira(testCase.gross)}</td>
                    <td style={{ padding: '12px' }}>
                      {formatNaira(testCase.expectedFee)} (Calculated: {formatNaira(calcFee)})
                    </td>
                    <td style={{ padding: '12px' }}>
                      {formatNaira(testCase.gross - testCase.expectedFee)} (Calculated:{' '}
                      {formatNaira(calcDriver)})
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span className={`badge ${passed ? 'success' : 'error'}`}>
                        {passed ? '✓ PASS' : '✗ FAIL'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
