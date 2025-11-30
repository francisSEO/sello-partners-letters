"use client"

import { useEffect, useState } from "react"
import { getLetter, updateReaction } from "@/lib/firestore-utils"
import { Card } from "@/components/ui/card"

interface LetterReaderProps {
  weekId: string
  myUserId: string
  partnerId: string
  onClose: () => void
}

export function LetterReader({ weekId, myUserId, partnerId, onClose }: LetterReaderProps) {
  const [partnerLetter, setPartnerLetter] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [selectedReaction, setSelectedReaction] = useState<string>("")

  const reactionEmojis = ["❤️", "🥺", "😍", "✨", "🔥"]

  useEffect(() => {
    const loadLetters = async () => {
      try {
        const partner = await getLetter(partnerId, weekId)
        setPartnerLetter(partner)
        setSelectedReaction(partner?.reactionEmoji || "")
      } catch (error) {
        console.error("Error loading letters:", error)
      } finally {
        setLoading(false)
      }
    }

    loadLetters()
  }, [weekId, myUserId, partnerId])

  const handleReaction = async (emoji: string) => {
    try {
      setSelectedReaction(emoji)
      await updateReaction(myUserId, weekId, partnerId, emoji)
    } catch (error) {
      console.error("Error updating reaction:", error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-background max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with back button */}
        <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border p-4 flex items-center gap-3">
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-smooth"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1 text-center">
            <p className="text-sm text-muted-foreground">
              Palabra de la semana: <span className="font-medium text-foreground">{partnerLetter?.weeklyWord}</span>
            </p>
          </div>
          <div className="w-6" /> {/* Spacer for centering */}
        </div>

        {/* Letter content with elegant typography */}
        <div className="p-8 md:p-12">
          {partnerLetter?.imageUrl && (
            <img
              src={partnerLetter.imageUrl}
              alt="Foto de la semana"
              className="w-full h-64 object-cover rounded-lg mb-8"
            />
          )}

          <div
            className="text-foreground leading-loose text-lg md:text-xl"
            style={{
              fontFamily: "'Crimson Text', 'Georgia', serif",
              letterSpacing: '0.01em',
              lineHeight: '1.8'
            }}
          >
            {partnerLetter?.contentHTML}
          </div>
        </div>

        {/* Reactions footer */}
        <div className="sticky bottom-0 bg-background/95 backdrop-blur-sm border-t border-border p-4">
          <div className="flex justify-center gap-2">
            {reactionEmojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className={`text-3xl p-3 rounded-lg transition-all duration-200 ${selectedReaction === emoji
                  ? "bg-primary/20 scale-110 shadow-lg"
                  : "hover:bg-muted/50 hover:scale-105"
                  }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function Letter({ onClick, hasPartnerLetter }: { onClick: () => void; hasPartnerLetter: boolean }) {
  return (
    <Card onClick={onClick} className="p-12 text-center cursor-pointer hover:shadow-lg transition-smooth space-y-4">
      <div className="text-6xl animate-bounce">💌</div>
      <p className="text-lg font-light text-foreground">Carta lista para leer</p>
      <p className="text-sm text-muted-foreground">Haz clic para abrir</p>
    </Card>
  )
}

export default LetterReader
