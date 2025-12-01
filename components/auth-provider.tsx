"use client"

import React, { useEffect, useState } from "react"
import { auth, googleProvider } from "@/lib/firebase"
import { signInWithPopup, signOut as firebaseSignOut, onAuthStateChanged, type User } from "firebase/auth"

interface AuthContextType {
  user: User | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = React.createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const user = result.user

      // Save user profile to Firestore
      const { saveUserProfile, linkPartnersByToken } = await import("@/lib/firestore-utils")
      await saveUserProfile(user.uid, {
        name: user.displayName || "Usuario",
        email: user.email || "",
        photoURL: user.photoURL || undefined,
      })

      // Check if there's a pairing token in the URL
      const urlParams = new URLSearchParams(window.location.search)
      const pairingToken = urlParams.get('pair')
      
      if (pairingToken) {
        // Try to link with the partner
        const linkResult = await linkPartnersByToken(user.uid, pairingToken)
        if (linkResult.success) {
          // Remove token from URL and reload to show updated state
          window.history.replaceState({}, document.title, window.location.pathname)
          // Reload page to show updated partner connection
          setTimeout(() => {
            window.location.reload()
          }, 500)
        }
      }
    } catch (error) {
      console.error("Sign in error:", error)
      throw error
    }
  }

  const signOut = async () => {
    try {
      await firebaseSignOut(auth)
    } catch (error) {
      console.error("Sign out error:", error)
      throw error
    }
  }

  return <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
