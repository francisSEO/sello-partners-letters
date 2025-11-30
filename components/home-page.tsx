"use client"

import { useEffect, useState } from "react"
import { useAuth } from "./auth-provider"
import { getUserProfile, getLetter, getWeekLetters, getCurrentWeekId } from "@/lib/firestore-utils"
import { Card } from "@/components/ui/card"
import { Letter } from "./letter-reader"
import { LetterEditor } from "./letter-editor"
import Timeline from "./timeline"
import LetterReader from "./letter-reader" // Import LetterReader

export default function HomePage() {
  const { user } = useAuth()
  const [userProfile, setUserProfile] = useState<any>(null)
  const [currentLetter, setCurrentLetter] = useState<any>(null)
  const [weekLetters, setWeekLetters] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showEditor, setShowEditor] = useState(false)
  const [showReader, setShowReader] = useState(false)
  const [activeTab, setActiveTab] = useState<"write" | "read" | "history">("write")

  const weekId = getCurrentWeekId()

  useEffect(() => {
    if (!user) return

    const loadData = async () => {
      try {
        const profile = await getUserProfile(user.uid)
        setUserProfile(profile)

        const letter = await getLetter(user.uid, weekId)
        setCurrentLetter(letter)

        const allLetters = await getWeekLetters(weekId)
        setWeekLetters(allLetters)
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [user, weekId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    )
  }

  const daysUntilDeadline = () => {
    const now = new Date()
    const endOfWeek = new Date(now)
    endOfWeek.setDate(now.getDate() + (7 - now.getDay()))
    endOfWeek.setHours(23, 59, 59, 999)
    const diff = endOfWeek.getTime() - now.getTime()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }

  const partnerId = userProfile?.partnerId
  const bothWritten = partnerId && currentLetter && weekLetters?.[partnerId]
  const partnerHasWritten = partnerId && weekLetters?.[partnerId] && !currentLetter

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-light text-foreground">💌 Cartas</h1>
              <p className="text-sm text-muted-foreground mt-1">Semana {weekId}</p>
            </div>
            <button
              onClick={() => window.location.href = '/settings'}
              className="text-2xl opacity-50 hover:opacity-100 transition-smooth"
            >
              ⚙️
            </button>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Card className="p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">Tu carta</p>
            <p className="text-2xl">{currentLetter ? "✅" : "🖊️"}</p>
            <p className="text-xs mt-2 text-muted-foreground">{currentLetter ? "Escrita" : "Pendiente"}</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">Pareja</p>
            <p className="text-2xl">
              {!userProfile?.partnerId ? "❓" : weekLetters?.[userProfile.partnerId] ? "✅" : "⏳"}
            </p>
            <p className="text-xs mt-2 text-muted-foreground">
              {!userProfile?.partnerId
                ? "Sin emparejar"
                : weekLetters?.[userProfile.partnerId]
                  ? "Escrita"
                  : "Esperando"}
            </p>
          </Card>
        </div>

        {/* Deadline reminder */}
        <div className="mb-6 p-3 bg-secondary/20 border border-secondary/50 rounded-lg text-center">
          <p className="text-sm text-muted-foreground">
            ⏰ Quedan <span className="font-medium text-foreground">{daysUntilDeadline()}</span> días para terminar
            vuestra carta semanal
          </p>
        </div>

        {/* Main Content */}
        {!userProfile?.partnerId ? (
          <Card className="p-6 text-center">
            <p className="text-3xl mb-4">💕</p>
            <p className="text-lg font-medium mb-2">No estás emparejado</p>
            <p className="text-sm text-muted-foreground mb-4">
              Ve a configuración para emparejar con alguien y empezar a intercambiar cartas
            </p>
            <button
              onClick={() => window.location.href = '/settings'}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-smooth"
            >
              Ir a configuración
            </button>
          </Card>
        ) : bothWritten ? (
          <div className="space-y-4">
            <Letter onClick={() => setShowReader(true)} hasPartnerLetter={true} />
          </div>
        ) : !currentLetter ? (
          <div>
            <p className="text-center text-muted-foreground mb-4">
              {partnerHasWritten
                ? "Tu pareja ya escribió, pero espera tú también escribas para mostrar las cartas"
                : "Comienza escribiendo tu carta de esta semana"}
            </p>
            <LetterEditor
              weekId={weekId}
              onSave={() => {
                setShowEditor(false)
                window.location.reload()
              }}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <Card className="p-6 text-center">
              <p className="text-sm text-muted-foreground mb-2">Carta escrita</p>
              <p className="text-3xl mb-2">✨</p>
              <p className="text-sm">
                {partnerHasWritten
                  ? "Ambos han escrito. ¡Haz clic en el sobre para leer!"
                  : "Esperando a que tu pareja escriba..."}
              </p>
            </Card>
            {bothWritten && (
              <button
                onClick={() => setShowReader(true)}
                className="w-full py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-smooth"
              >
                Ver carta
              </button>
            )}
          </div>
        )}

        {/* Letter Reader Modal */}
        {showReader && userProfile?.partnerId && (
          <LetterReader
            weekId={weekId}
            myUserId={user?.uid!}
            partnerId={userProfile.partnerId}
            onClose={() => setShowReader(false)}
          />
        )}

        {/* Timeline */}
        <div className="mt-8 pt-6 border-t border-border">
          <Timeline userId={user?.uid!} />
        </div>
      </div>
    </div>
  )
}
