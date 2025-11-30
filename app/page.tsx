"use client"

import { useAuth } from "@/components/auth-provider"
import LoginPage from "@/components/login-page"
import HomePage from "@/components/home-page"

export default function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    )
  }

  return user ? <HomePage /> : <LoginPage />
}
