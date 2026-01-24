// src/app/api/auth/create-user-record/route.ts
// API route to create user record in public.users table after registration

import { NextRequest, NextResponse } from 'next/server';
import { createUserRecord } from '@/lib/supabaseServer';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, role, fullName } = body;

    // Validate required fields
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Validate role
    const validRoles = ['admin', 'seller', 'user'];
    const userRole = validRoles.includes(role) ? role : 'user';

    // Create user record
    const result = await createUserRecord(userId, userRole, fullName);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to create user record' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[create-user-record] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
