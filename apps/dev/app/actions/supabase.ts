'use server'

import { supabase } from '@/lib/supabase-client'
import { createClient } from '@supabase/supabase-js'

// Get current user and check authorization
async function getCurrentUserWithRole() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables')
  }

  const serverClient = createClient(supabaseUrl, supabaseAnonKey)
  const { data: { user }, error } = await serverClient.auth.getUser()

  if (error || !user) {
    throw new Error('Not authenticated')
  }

  const role = user.user_metadata?.role || 'unknown'
  return { user, role }
}

export async function approveDocument(
  driverPhone: string,
  documentType: 'id_proof' | 'driver_license' | 'vehicle_inspection' | 'insurance'
) {
  try {
    const { role } = await getCurrentUserWithRole()

    if (role !== 'admin') {
      throw new Error('Unauthorized: Only admins can approve documents')
    }

    // Update the document verification status
    const { error } = await supabase
      .from('document_verifications')
      .update({ status: 'verified' })
      .eq('driver_phone', driverPhone)
      .eq('document_type', documentType)

    if (error) {
      throw new Error(`Failed to approve document: ${error.message}`)
    }

    return { success: true, message: `Document approved for ${driverPhone}` }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
}

export async function createTestOffer(
  riderPhone: string,
  pickupLocation: string,
  dropoffLocation: string,
  fareAmount: number
) {
  try {
    const { role } = await getCurrentUserWithRole()

    if (role !== 'admin') {
      throw new Error('Unauthorized: Only admins can create test offers')
    }

    // Get rider ID from phone
    const { data: riders, error: riderError } = await supabase
      .from('profiles')
      .select('id')
      .eq('phone', riderPhone)
      .eq('role', 'rider')
      .limit(1)

    if (riderError || !riders || riders.length === 0) {
      throw new Error(`Rider with phone ${riderPhone} not found`)
    }

    const riderId = riders[0].id

    // Create offer
    const { data: offer, error: offerError } = await supabase
      .from('offers')
      .insert({
        rider_id: riderId,
        pickup_location: pickupLocation,
        dropoff_location: dropoffLocation,
        fare_amount: fareAmount,
        status: 'pending',
        created_at: new Date().toISOString(),
      })
      .select()

    if (offerError) {
      throw new Error(`Failed to create offer: ${offerError.message}`)
    }

    return { success: true, offer: offer?.[0], message: 'Test offer created' }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
}

export async function getDriverDocuments(driverPhone: string) {
  try {
    const { role } = await getCurrentUserWithRole()

    if (role !== 'admin') {
      throw new Error('Unauthorized: Only admins can view driver documents')
    }

    const { data: documents, error } = await supabase
      .from('document_verifications')
      .select('*')
      .eq('driver_phone', driverPhone)

    if (error) {
      throw new Error(`Failed to fetch documents: ${error.message}`)
    }

    return { success: true, documents }
  } catch (error) {
    return { success: false, error: (error as Error).message, documents: [] }
  }
}

export async function getPendingDocuments() {
  try {
    const { role } = await getCurrentUserWithRole()

    if (role !== 'admin') {
      throw new Error('Unauthorized: Only admins can view pending documents')
    }

    const { data: documents, error } = await supabase
      .from('document_verifications')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch documents: ${error.message}`)
    }

    return { success: true, documents }
  } catch (error) {
    return { success: false, error: (error as Error).message, documents: [] }
  }
}
