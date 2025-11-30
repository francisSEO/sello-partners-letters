"use client"

import { useAuth } from "./auth-provider"

export default function LoginPage() {
  const { signInWithGoogle } = useAuth()

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10">
      <div className="text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-light tracking-tight text-foreground">💌 Cartas</h1>
          <p className="text-lg text-muted-foreground font-light">Escribe una carta cada semana con tu amor</p>
        </div>

        <p className="text-sm text-muted-foreground max-w-sm">
          Una forma minimalista y romántica de conectar cada semana con palabras sinceras.
        </p>

        <button
          onClick={signInWithGoogle}
          className="mt-8 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-smooth font-medium"
        >
          Inicia con Google
        </button>
      </div>
    </div>
  )
}
