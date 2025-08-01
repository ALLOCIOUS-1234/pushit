"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Eye, EyeOff, Loader2, ArrowLeft, Mail, CheckCircle, AlertTriangle, LogIn } from "lucide-react"
import Link from "next/link"

import { supabase } from "@/lib/supabase"
import { toast } from "sonner"
import { FcGoogle } from "react-icons/fc";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
}

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [verificationCode, setVerificationCode] = useState("")
  const [pendingEmail, setPendingEmail] = useState("")
  const [pendingName, setPendingName] = useState("")
  const router = useRouter()

  // Department options
  const departments = [
    { value: 'waste', label: 'Waste Management' },
    { value: 'roads', label: 'Roads & Lights' },
    { value: 'wildlife', label: 'Bees/Wildlife' },
    { value: 'water', label: 'Water & Drainage' },
    { value: 'safety', label: 'Safety' },
    { value: 'other', label: 'Other' }
  ] as const
  
  type Department = typeof departments[number]['value']

  // Form data
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    department: ""
  })

  useEffect(() => {
    // Check if user is already authenticated
    const userEmail = localStorage.getItem("userEmail")
    const userRole = localStorage.getItem("userRole")

    if (userEmail && userRole) {
      router.push("/home")
    }
  }, [router])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError("")
    setSuccess("")
  }

  const validateForm = () => {
    if (!isLogin) {
      if (!formData.name.trim()) {
        setError("Full name is required")
        return false
      }
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match")
        return false
      }
      if (formData.password.length < 6) {
        setError("Password must be at least 6 characters long")
        return false
      }
    }

    if (!formData.email.trim()) {
      setError("Email is required")
      return false
    }

    if (!formData.password.trim()) {
      setError("Password is required")
      return false
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address")
      return false
    }

    return true
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsLoading(true);
    setError("");
    try {
      // First create the user in auth
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.name,
            department: formData.department
          }
        }
      });

      if (error) throw error;

      // Then create the user profile with department
      const { error: profileError } = await supabase
        .from('users')
        .insert([{
          id: data.user?.id,
          name: formData.name,
          email: formData.email,
          department: formData.department,
          role: 'user', // Default role is user
          avatar_url: data.user?.user_metadata?.avatar_url || null
        }]);

      if (profileError) throw profileError;

      // If email confirmation is required
      if (data.user?.identities?.length === 0) {
        setError('This email is already registered. Please try logging in instead.');
        return;
      }

      setPendingEmail(formData.email);
      setPendingName(formData.name);
      setIsVerifying(true);
      setSuccess("✅ Verification code sent to your email! Please check your inbox.");
    } catch (err: any) {
      console.error('Signup error:', err);
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }
  
  const handleGoogleSignIn = async () => {
    try {
      setError('');
      setIsLoading(true);
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });
      
      if (error) throw error;
      
      // The actual redirection and user creation will be handled by the auth callback
      
    } catch (err: any) {
      console.error('Google sign in error:', err);
      setError(err.message || 'Failed to sign in with Google');
      setIsLoading(false);
    }
  }
  
  // Handle user session after OAuth sign in
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        try {
          // Check if user exists in the database
          const { data: userData, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single();
            
          let user = null;
          
          if (userError || !userData) {
            // Create user if doesn't exist
            const { data: newUser, error: createError } = await supabase
              .from('users')
              .insert([{
                id: session.user.id,
                email: session.user.email,
                name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
                avatar_url: session.user.user_metadata?.avatar_url,
                role: 'user', // Default role
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              }])
              .select()
              .single();
              
            if (createError) throw createError;
            user = newUser;
          } else {
            user = userData;
          }
          
          // Store user data in localStorage
          localStorage.setItem('user', JSON.stringify({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            department: user.department,
            avatar: user.avatar_url
          }));
          
          localStorage.setItem('userToken', session.access_token || '');
          
          // Redirect based on role
          let redirectPath = '/home';
          if (user.role === 'admin') {
            redirectPath = '/admin/dashboard';
          } else if (user.role === 'department') {
            redirectPath = '/department/dashboard';
          }
          
          router.push(redirectPath);
          
        } catch (error) {
          console.error('Error handling user session:', error);
          setError('An error occurred while signing in. Please try again.');
        }
      }
    });
    
    return () => {
      subscription?.unsubscribe();
    };
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      })

      if (authError) throw authError

      // Get user's profile data
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user?.id)
        .single()

      if (userError) throw userError

      // Store user data in localStorage
      const user = {
        id: authData.user?.id,
        email: authData.user?.email,
        name: userData?.name || authData.user?.user_metadata?.full_name || 'User',
        role: userData?.role || 'user',
        department: userData?.department || null,
        avatar: userData?.avatar_url || authData.user?.user_metadata?.avatar_url || null
      }

      localStorage.setItem('user', JSON.stringify(user))
      localStorage.setItem('userToken', authData.session?.access_token || '')

      // Redirect based on user role
      let redirectPath = '/home'
      let welcomeMessage = 'Welcome back!'

      if (user.role === 'admin') {
        redirectPath = '/admin/dashboard'
        welcomeMessage = 'Welcome back, Administrator!'
      } else if (user.role === 'department') {
        redirectPath = `/department/dashboard`
        welcomeMessage = `Welcome back, ${user.department || 'Department'}!`
      }

      // Show welcome message and redirect
      toast.success(welcomeMessage)
      router.push(redirectPath)
      
    } catch (error: any) {
      console.error('Login error:', error)
      const errorMessage = error.message.includes('Invalid login credentials') 
        ? 'Invalid email or password. Please try again.'
        : 'Login failed. Please try again.'
      
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!verificationCode.trim() || verificationCode.length !== 6) {
      setError("Please enter a valid 6-digit verification code")
      return
    }

    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: pendingEmail,
          code: verificationCode,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Verification failed")
      }

      // Store session data
      localStorage.setItem("userEmail", data.user.email)
      localStorage.setItem("userName", data.user.name)
      localStorage.setItem("userRole", data.user.role)
      localStorage.setItem("userId", data.user.id)

      setSuccess("🎉 Account verified successfully! Welcome to Universe!")

      setTimeout(() => {
        router.push("/home")
      }, 2000)
    } catch (err: any) {
      setError(err.message || "Verification failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const resendVerificationCode = async () => {
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pendingName,
          email: pendingEmail,
          password: formData.password,
          confirmPassword: formData.password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to resend code")
      }

      setSuccess("✅ New verification code sent to your email!")
    } catch (err: any) {
      setError(err.message || "Failed to resend verification code.")
    } finally {
      setIsLoading(false)
    }
  }

  // Verification screen
  if (isVerifying) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-purple-600" />
            </div>
            <CardTitle className="text-2xl">Verify Your Email</CardTitle>
            <CardDescription>
              We've sent a 6-digit code to
              <br />
              <strong>{pendingEmail}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-600">{success}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleVerification} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Verification Code</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  maxLength={6}
                  className="text-center text-2xl tracking-widest font-mono"
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading || verificationCode.length !== 6}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify Account"
                )}
              </Button>
            </form>

            <div className="text-center space-y-2">
              <p className="text-sm text-gray-600">
                Didn't receive the code?{" "}
                <button
                  type="button"
                  onClick={resendVerificationCode}
                  disabled={isLoading}
                  className="text-purple-600 hover:underline font-medium"
                >
                  Resend Code
                </button>
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsVerifying(false)
                  setVerificationCode("")
                  setPendingEmail("")
                  setPendingName("")
                }}
                className="text-sm text-gray-500 hover:underline"
              >
                Back to Sign Up
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="w-full max-w-md space-y-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center">
              Konza City Admin {isLogin ? "Login" : "Sign Up"}
            </CardTitle>
            <div className="text-center mt-2">
              <button
                type="button"
                className="text-sm text-purple-600 hover:underline"
                onClick={() => {
                  setIsLogin(!isLogin)
                  setError("")
                  setSuccess("")
                }}
              >
                {isLogin
                  ? "New here? Create an account"
                  : "Already have an account? Sign in"}
              </button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={isLogin ? handleLogin : handleSignup} className="space-y-4">
              {!isLogin && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <select
                      id="department"
                      className="w-full border rounded px-3 py-2"
                      value={formData.department}
                      onChange={(e) => handleInputChange("department", e.target.value)}
                      required
                    >
                      <option value="">Select department</option>
                      {departments.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    placeholder="Enter your password"
                    className="w-full"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500"
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </div>

              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                      placeholder="Confirm your password"
                      className="w-full"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500"
                    >
                      {showConfirmPassword ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {success && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLogin ? "Sign In" : "Sign Up"}
              </Button>
            </form>
            <div className="text-sm text-center">
              <p className="text-gray-500">
                For Konza City administrators only
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
