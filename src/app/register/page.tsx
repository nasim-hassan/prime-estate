// src/app/register/page.tsx
// Registration with Supabase email confirmation
// Supports: ADMIN, SELLER (Property Seller), BUYER (Property Buyer)
"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

type RoleType = "user" | "seller" | "admin";

interface UserFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  role: RoleType;
  companyName?: string;
  licenseNumber?: string;
  businessAddress?: string;
}

// Role display configuration
const ROLE_OPTIONS: { value: RoleType; label: string; description: string }[] = [
  { 
    value: "user", 
    label: "Property Buyer", 
    description: "Browse properties and request site visits or meetings" 
  },
  { 
    value: "seller", 
    label: "Property Seller", 
    description: "List and manage your properties on the platform" 
  },
  { 
    value: "admin", 
    label: "Admin", 
    description: "Full access to manage the entire platform" 
  },
];

export default function RegisterPage() {
  const [formData, setFormData] = useState<UserFormData>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    role: "user",
    companyName: "",
    licenseNumber: "",
    businessAddress: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const inputClass =
    "mt-1 block w-full p-3 border border-gray-200 rounded-xl bg-white text-black caret-black placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const labelClass = "block text-sm font-medium text-gray-900";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      setIsSubmitting(false);
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.");
      setIsSubmitting(false);
      return;
    }

    try {
      // Step 1: Sign up with Supabase Auth
      // Email confirmation will be sent automatically based on Supabase settings
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/login?confirmed=true`,
          data: {
            // Store role in user metadata (backup/fallback)
            full_name: formData.name,
            phone: formData.phone,
            role: formData.role,
            company_name: formData.companyName || null,
            license_number: formData.licenseNumber || null,
            business_address: formData.businessAddress || null,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.user) {
        // Check if email already exists (identities length = 0)
        if (data.user.identities && data.user.identities.length === 0) {
          setError("This email is already registered. Please log in instead.");
          return;
        }

        // Step 2: Create user record in public.users table with role
        // This ensures role is stored in the database (not just metadata)
        try {
          const response = await fetch('/api/auth/create-user-record', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: data.user.id,
              role: formData.role,
              fullName: formData.name,
            }),
          });

          if (!response.ok) {
            console.error('Failed to create user record, but auth succeeded');
            // Don't fail registration - role will fall back to metadata
          }
        } catch (apiError) {
          console.error('API call failed:', apiError);
          // Don't fail registration - role will fall back to metadata
        }

        setSuccess(true);
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError("An error occurred during registration. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Get current role label for display
  const currentRoleOption = ROLE_OPTIONS.find(r => r.value === formData.role);

  // Success state - show email confirmation message
  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-gray-200 bg-white p-8 shadow-sm text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Check your email</h1>
          
          <p className="text-gray-600 mb-4">
            We've sent a confirmation link to <strong>{formData.email}</strong>.
            Please check your inbox and click the link to activate your account.
          </p>

          {/* Role confirmation */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
            <p className="text-sm text-blue-800">
              <strong>Account type:</strong> {currentRoleOption?.label}
            </p>
            <p className="text-xs text-blue-600 mt-1">
              {formData.role === 'user' 
                ? "After confirming, you can browse properties and submit requests."
                : "After confirming, you'll have access to the admin dashboard."}
            </p>
          </div>
          
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-6">
            <p className="text-sm text-amber-800">
              <strong>Tip:</strong> If you don't see the email, check your spam folder.
            </p>
          </div>
          
          <div className="space-y-3">
            <Link
              href="/login"
              className="block w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
            >
              Go to Login
            </Link>
            
            <button
              onClick={() => setSuccess(false)}
              className="block w-full py-3 px-4 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
            >
              Use a different email
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-8">
            <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
              Create account
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Register to access Prime Estate.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Account Type - First to set context */}
            <div>
              <label htmlFor="role" className={labelClass}>
                Account type *
              </label>
              <select
                id="role"
                name="role"
                required
                value={formData.role}
                onChange={handleChange}
                className={inputClass}
              >
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                {currentRoleOption?.description}
              </p>
              {formData.role === "admin" && (
                <p className="mt-1 text-xs text-orange-600 font-medium">
                  ⚠️ Admin accounts have full platform access.
                </p>
              )}
            </div>

            {/* Name */}
            <div>
              <label htmlFor="name" className={labelClass}>
                Full name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className={inputClass}
                placeholder="Your full name"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className={labelClass}>
                Email address *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className={inputClass}
                placeholder="you@example.com"
              />
              <p className="mt-1 text-xs text-gray-500">
                We'll send a confirmation link to this email.
              </p>
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone number *
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                className={inputClass}
                placeholder="+8801XXXXXXXXX"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className={labelClass}>
                Password *
              </label>
              <input
                type="password"
                id="password"
                name="password"
                required
                minLength={8}
                value={formData.password}
                onChange={handleChange}
                className={inputClass}
                placeholder="At least 8 characters"
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className={labelClass}>
                Confirm password *
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className={inputClass}
                placeholder="Re-enter your password"
              />
            </div>

            {/* Seller Business Information */}
            {formData.role === "seller" && (
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 space-y-4">
                <h3 className="text-sm font-semibold text-gray-900">
                  Business information
                </h3>

                <div>
                  <label htmlFor="companyName" className={labelClass}>
                    Company name *
                  </label>
                  <input
                    id="companyName"
                    name="companyName"
                    required
                    value={formData.companyName}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Your company name"
                  />
                </div>

                <div>
                  <label htmlFor="licenseNumber" className={labelClass}>
                    Business license number *
                  </label>
                  <input
                    id="licenseNumber"
                    name="licenseNumber"
                    required
                    value={formData.licenseNumber}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="License number"
                  />
                </div>

                <div>
                  <label htmlFor="businessAddress" className={labelClass}>
                    Business address *
                  </label>
                  <textarea
                    id="businessAddress"
                    name="businessAddress"
                    required
                    rows={3}
                    value={formData.businessAddress}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Full business address"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full rounded-xl py-3 text-base font-semibold text-white transition-colors ${
                isSubmitting
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isSubmitting ? "Creating account..." : "Create account"}
            </button>

            {/* Login Link */}
            <div className="text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-blue-600 hover:text-blue-700"
              >
                Sign in
              </Link>
            </div>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          By continuing, you agree to our{" "}
          <Link href="/terms" className="underline">terms of service</Link> and{" "}
          <Link href="/privacy" className="underline">privacy policy</Link>.
        </p>
      </div>
    </div>
  );
}
