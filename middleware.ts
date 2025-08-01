import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { Department } from '@/types/department'

// List of public paths that don't require authentication
const publicPaths = ['/login', '/auth/callback', '/', '/landing']

// List of protected paths and their required roles
const protectedPaths: { [key: string]: string[] } = {
  '/admin/dashboard': ['admin'],
  '/admin/departments': ['admin'],
  '/admin/users': ['admin'],
  '/admin/reports': ['admin', 'department'],
  '/department/dashboard': ['department'],
  '/department/reports': ['department'],
  '/home': ['user', 'department'],
  '/profile': ['user', 'department', 'admin'],
  '/reports': ['user', 'department', 'admin']
}

// Function to check if a path is protected
const isPathProtected = (path: string) => {
  return Object.keys(protectedPaths).some(protectedPath => 
    path.startsWith(protectedPath)
  )
}

// Function to get the required role for a path
const getRequiredRoles = (path: string) => {
  const matchedPath = Object.keys(protectedPaths).find(protectedPath => 
    path.startsWith(protectedPath)
  )
  return matchedPath ? protectedPaths[matchedPath] : []
}

// Middleware for handling authentication and authorization
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const response = NextResponse.next()
  
  // Skip middleware for public paths
  if (publicPaths.some(path => pathname.startsWith(path))) {
    return response
  }

  // Create a Supabase client configured to use cookies
  const supabase = createMiddlewareClient({ req: request, res: response })
  
  // Get the session
  const { data: { session }, error } = await supabase.auth.getSession()
  
  // If no session and trying to access a protected route, redirect to login
  if (!session && isPathProtected(pathname)) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirectedFrom', pathname)
    return NextResponse.redirect(loginUrl)
  }
  
  // If session exists and user is trying to access login/register, redirect to home
  if (session && (pathname === '/login' || pathname === '/register')) {
    // Get user role
    const { data: user } = await supabase
      .from('users')
      .select('role, department')
      .eq('id', session.user.id)
      .single()
    
    let redirectPath = '/home'
    
    // Redirect based on role
    if (user?.role === 'admin') {
      redirectPath = '/admin/dashboard'
    } else if (user?.role === 'department') {
      redirectPath = '/department/dashboard'
    }
    
    return NextResponse.redirect(new URL(redirectPath, request.url))
  }
  
  // Check if the path requires specific roles
  if (session && isPathProtected(pathname)) {
    const requiredRoles = getRequiredRoles(pathname)
    
    if (requiredRoles.length > 0) {
      // Get user role
      const { data: user } = await supabase
        .from('users')
        .select('role, department')
        .eq('id', session.user.id)
        .single()
      
      // Check if user has required role
      if (user && !requiredRoles.includes(user.role)) {
        // If user doesn't have required role, redirect to appropriate dashboard
        let redirectPath = '/home'
        
        if (user.role === 'admin') {
          redirectPath = '/admin/dashboard'
        } else if (user.role === 'department') {
          redirectPath = '/department/dashboard'
        }
        
        return NextResponse.redirect(new URL(redirectPath, request.url))
      }
      
      // For department-specific routes, check if user has access to the department
      if (pathname.startsWith('/admin/department/')) {
        const department = pathname.split('/')[3] as Department
        
        if (user?.role === 'department' && user.department !== department) {
          return NextResponse.redirect(new URL('/department/dashboard', request.url))
        }
      }
    }
  }
  
  return response
}

// Define which routes to apply middleware to
export const config = {
  matcher: [
    "/admin/:path*",
  ],
}
