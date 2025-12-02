"use client"

import { useEffect, useState } from "react"
import { useAuth } from "./auth-provider"
import { getUserProfile, getLetter, getWeekLetters, getCurrentWeekId, formatWeekDisplay } from "@/lib/firestore-utils"
import { doc, onSnapshot } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Card } from "@/components/ui/card"
import { Letter } from "./letter-reader"
import { LetterEditor } from "./letter-editor"
import Timeline from "./timeline"
import LetterReader from "./letter-reader" // Import LetterReader
import { ThemeToggle } from "./theme-toggle"

export default function HomePage() {
  const { user } = useAuth()
  const [userProfile, setUserProfile] = useState<any>(null)
  const [currentLetter, setCurrentLetter] = useState<any>(null)
  const [weekLetters, setWeekLetters] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showEditor, setShowEditor] = useState(false)
  const [showReader, setShowReader] = useState(false)
  const [activeTab, setActiveTab] = useState<"write" | "read" | "history">("write")
  const [refreshKey, setRefreshKey] = useState(0)

  const weekId = getCurrentWeekId()

  useEffect(() => {
    if (!user) return

    const loadData = async () => {
      try {
        // Reload profile to ensure we have the latest data including partnerId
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

    // Listen for real-time updates to user profile (including partnerId changes)
    const userRef = doc(db, "users", user.uid)
    const unsubscribe = onSnapshot(userRef, async (docSnap) => {
      if (docSnap.exists()) {
        const updatedProfile = docSnap.data()
        setUserProfile(updatedProfile as any)
        // Reload letters if partner changed
        const letter = await getLetter(user.uid, weekId)
        setCurrentLetter(letter)
        const allLetters = await getWeekLetters(weekId)
        setWeekLetters(allLetters)
      }
    }, (error) => {
      console.error("Error listening to user profile:", error)
    })

    return () => {
      unsubscribe()
    }
  }, [user, weekId, refreshKey])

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
    <div className="min-h-screen bg-background transition-colors duration-500">
      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-6xl font-light tracking-tight text-foreground"
                style={{ fontFamily: 'var(--font-handwriting)' }}>
                Letteo
              </h1>
              <p className="text-sm text-muted-foreground mt-2 font-medium tracking-wide">{formatWeekDisplay(weekId)}</p>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                onClick={() => window.location.href = '/settings'}
                className="cursor-pointer p-2 rounded-full hover:bg-secondary/50 transition-all duration-300 text-muted-foreground hover:text-foreground"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
              </button>
            </div>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
          <Card className="p-6 border-1 border-foreground  bg-card/50 hover:bg-card transition-colors duration-300">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase mb-3">Tu carta</p>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${currentLetter ? "bg-primary" : "bg-muted-foreground/30"}`} />
              <p className="text-sm font-medium">{currentLetter ? "Completado" : "Pendiente"}</p>
            </div>
          </Card>
          <Card className="p-6 border-1 border-foreground  bg-card/50 hover:bg-card transition-colors duration-300">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase mb-3">La de tu Partner</p>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${!userProfile?.partnerId ? "bg-destructive" : weekLetters?.[userProfile.partnerId] ? "bg-primary" : "bg-muted-foreground/30"}`} />
              <p className="text-sm font-medium">
                {!userProfile?.partnerId
                  ? "Sin conexión"
                  : weekLetters?.[userProfile.partnerId]
                    ? "Completado"
                    : "Esperando"}
              </p>
            </div>
          </Card>
        </div>

        {/* Deadline reminder */}
        <div className="mb-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
          <p className="text-sm text-muted-foreground text-center font-light">
            <span className="font-medium text-foreground">{daysUntilDeadline()} días</span> restantes esta semana
          </p>
        </div>

        {/* Main Content */}
        <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
          {!userProfile?.partnerId ? (
            <Card className="p-8 text-center border-none shadow-sm bg-card/80">
              <div className="w-12 h-12 bg-secondary/30 rounded-full flex items-center justify-center mx-auto mb-6 text-secondary-foreground">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" x2="20" y1="8" y2="14" /><line x1="23" x2="17" y1="11" y2="11" /></svg>
              </div>
              <h3 className="text-lg font-medium mb-2">Conecta con tu partner</h3>
              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                Para comenzar la experiencia, necesitas vincular tu cuenta.
              </p>
              <button
                onClick={() => window.location.href = '/settings'}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-full text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Configurar conexión
              </button>
            </Card>
          ) : bothWritten ? (
            <div className="space-y-4">
              <Letter
                onClick={() => setShowReader(true)}
                hasPartnerLetter={true}
                isRead={weekLetters?.[userProfile.partnerId]?.read}
              />
            </div>
          ) : !currentLetter ? (
            <div>
              <div className="mb-8 text-center">
                <p className="text-muted-foreground font-light mb-6">
                  {partnerHasWritten
                    ? "Tu partner ha finalizado. Es tu turno."
                    : "El lienzo está en blanco."}
                </p>

                <button
                  onClick={() => setShowEditor(true)}
                  className="relative inline-flex items-center justify-center px-8 py-4 font-medium text-white transition-all duration-200 bg-popover-foreground border border-border rounded-full cursor-pointer hover:shadow-lg hover:-translate-y-0.5 dark:bg-foreground dark:text-popover"
                >
                  <span className="mr-2 text-xl">✍️</span>
                  <span>Comenzar a escribir</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Card className="p-12 text-center border-none shadow-sm bg-card/80">
                <div className="w-16 h-16 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-secondary-foreground"><path d="M20 6 9 17l-5-5" /></svg>
                </div>
                <h3 className="text-lg font-medium mb-2">Todo listo por tu parte</h3>
                <p className="text-sm text-muted-foreground">
                  {partnerHasWritten
                    ? "Ambos habéis terminado."
                    : "Esperando a tu partner..."}
                </p>
              </Card>
              {bothWritten && (
                <button
                  onClick={() => setShowReader(true)}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity"
                >
                  Leer carta
                </button>
              )}
            </div>
          )}
        </div>

        {/* Letter Editor Modal */}
        {showEditor && (
          <LetterEditor
            weekId={weekId}
            onClose={() => setShowEditor(false)}
            onSave={() => {
              setShowEditor(false)
              window.location.reload()
            }}
          />
        )}

        {/* Letter Reader Modal */}
        {showReader && userProfile?.partnerId && (
          <LetterReader
            weekId={weekId}
            myUserId={user?.uid!}
            partnerId={userProfile.partnerId}
            onClose={() => {
              setShowReader(false)
              // Refresh data to update read status
              setRefreshKey(prev => prev + 1)
            }}
          />
        )}

        {/* Timeline */}
        <div className="mt-8 pt-6">
          <Timeline userId={user?.uid!} />
        </div>
      </div>
    </div >
  )
}
