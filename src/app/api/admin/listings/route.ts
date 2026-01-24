// src/app/api/admin/listings/route.ts
// Admin listing management actions
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl)
  throw new Error('Missing environment variable: NEXT_PUBLIC_SUPABASE_URL');
if (!serviceRoleKey)
  throw new Error('Missing environment variable: SUPABASE_SERVICE_ROLE_KEY');

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

// Helper to check if user is admin
async function isUserAdmin(userId: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from('users')
    .select('role')
    .eq('user_id', userId)
    .single();

  return !error && data?.role === 'admin';
}

// PATCH - Update listing status
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { listingId, status, userId } = body;

    if (!listingId || !status || !userId) {
      return NextResponse.json(
        { error: 'Listing ID, status, and user ID are required' },
        { status: 400 }
      );
    }

    // Verify user is admin
    const isAdmin = await isUserAdmin(userId);
    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      );
    }

    // Validate status
    const validStatuses = ['Available', 'Pending', 'Sold'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be Available, Pending, or Sold.' },
        { status: 400 }
      );
    }

    // Update listing status
    const { data, error } = await supabaseAdmin
      .from('properties')
      .update({ status })
      .eq('id', listingId)
      .select()
      .single();

    if (error) {
      console.error('Status update error:', error);
      return NextResponse.json(
        { error: 'Failed to update listing status' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Listing status updated to ${status}`,
      listing: data,
    });
  } catch (error) {
    console.error('Admin listing PATCH error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete listing
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const listingId = searchParams.get('listingId');
    const userId = searchParams.get('userId');

    if (!listingId || !userId) {
      return NextResponse.json(
        { error: 'Listing ID and user ID are required' },
        { status: 400 }
      );
    }

    // Verify user is admin
    const isAdmin = await isUserAdmin(userId);
    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      );
    }

    // Delete listing images first (cascade might handle this, but being safe)
    await supabaseAdmin
      .from('property_images')
      .delete()
      .eq('property_id', listingId);

    // Delete the listing
    const { error } = await supabaseAdmin
      .from('properties')
      .delete()
      .eq('id', listingId);

    if (error) {
      console.error('Listing delete error:', error);
      return NextResponse.json(
        { error: 'Failed to delete listing' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Listing deleted successfully',
    });
  } catch (error) {
    console.error('Admin listing DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
