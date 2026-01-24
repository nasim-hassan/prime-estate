// src/lib/supabaseServer.ts
// Server-side Supabase client with service role key for admin operations

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// This client bypasses RLS - use only on server for admin operations
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/**
 * Create a user record in public.users table with their role
 * This should be called after successful Supabase auth signup
 * Note: full_name is stored in Supabase user metadata, not in this table
 */
export async function createUserRecord(
  userId: string,
  role: 'admin' | 'seller' | 'user',
  fullName?: string // Kept for logging/debugging, not inserted into DB
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabaseAdmin
      .from('users')
      .insert({
        user_id: userId,
        role: role,
        // Note: full_name is not in the users table schema
        // It's stored in Supabase user_metadata instead
      });

    if (error) {
      // If duplicate key, user already exists - not an error
      if (error.code === '23505') {
        console.log('[supabaseServer] User record already exists, skipping insert');
        return { success: true };
      }
      console.error('[supabaseServer] Error creating user record:', error);
      return { success: false, error: error.message };
    }

    console.log('[supabaseServer] User record created successfully for:', userId, 'with role:', role, 'name:', fullName);
    return { success: true };
  } catch (err) {
    console.error('[supabaseServer] Unexpected error:', err);
    return { success: false, error: 'Failed to create user record' };
  }
}
