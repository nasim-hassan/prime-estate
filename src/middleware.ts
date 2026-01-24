// src/middleware.ts
// Middleware for authentication and role-based access control
import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

// Role type for type safety
type UserRole = 'admin' | 'seller' | 'user';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  
  // =====================================================
  // ROUTE DEFINITIONS
  // =====================================================
  
  // Admin routes - require ADMIN or SELLER role
  const isAdminRoute = pathname.startsWith("/admin");
  
  // Login page - redirect to appropriate page if authenticated
  const isLoginRoute = pathname === "/admin/login";
  
  // Register page - always accessible
  const isRegisterRoute = pathname === "/register";

  // =====================================================
  // AUTHENTICATION CHECK
  // =====================================================
  
  // Redirect to login if accessing admin route without auth
  if (isAdminRoute && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // =====================================================
  // ROLE-BASED ACCESS CONTROL
  // =====================================================
  
  if (isAdminRoute && user) {
    // Get user role from metadata or database
    let role: UserRole = 'user';
    
    // First check user metadata (faster)
    if (user.user_metadata?.role) {
      role = user.user_metadata.role as UserRole;
    }
    
    // For extra security, verify against database
    // Note: This adds latency but ensures role integrity
    try {
      const { data: userData } = await supabase
        .from('users')
        .select('role')
        .eq('user_id', user.id)
        .single();
      
      if (userData?.role) {
        role = userData.role as UserRole;
      }
    } catch (err) {
      // If database lookup fails, use metadata role
      console.log('[middleware] Database role lookup failed, using metadata');
    }

    // BUYER (role = 'user') cannot access admin routes
    if (role === 'user') {
      console.log('[middleware] Buyer attempted to access admin route, redirecting to home');
      return NextResponse.redirect(new URL("/", request.url));
    }
    
    // ADMIN and SELLER can access admin routes - continue
  }

  // =====================================================
  // AUTHENTICATED REDIRECT FROM LOGIN
  // =====================================================
  
  // Redirect from login page if already authenticated
  if (isLoginRoute && user) {
    // Get role to determine redirect destination
    let role: UserRole = 'user';
    
    if (user.user_metadata?.role) {
      role = user.user_metadata.role as UserRole;
    }
    
    try {
      const { data: userData } = await supabase
        .from('users')
        .select('role')
        .eq('user_id', user.id)
        .single();
      
      if (userData?.role) {
        role = userData.role as UserRole;
      }
    } catch (err) {
      // Use metadata role
    }

    // Redirect based on role
    if (role === 'admin' || role === 'seller') {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    } else {
      // Buyers go to homepage
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Register page is always accessible
  // (Users might want to register another account, or admins might demo registration)

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/login", "/register"],
};
