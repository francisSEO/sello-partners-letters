"use client"

import { useEffect, useState } from "react"
import { getLetter, updateReaction, markLetterAsRead } from "@/lib/firestore-utils"
import { triggerEmojiConfetti } from "@/lib/confetti"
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

  const reactionEmojis = ["✨", "🌊", "🪐", "🍃", "🔥"]

  useEffect(() => {
    const loadLetters = async () => {
      try {
        const partner = await getLetter(partnerId, weekId)
        setPartnerLetter(partner)
        setSelectedReaction(partner?.reactionEmoji || "")

        // Mark as read if not already read
        if (partner && !partner.read) {
          await markLetterAsRead(weekId, partnerId)
        }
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
      triggerEmojiConfetti(emoji)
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
      className="fixed inset-0 bg-background/80 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300"
      onClick={onClose}
    >
      <div
        className="bg-card max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl animate-in zoom-in-95 duration-300 border border-border/50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with back button */}
        <div className="sticky top-0 bg-card/95 border-b border-border/50 p-4 flex items-center gap-3 z-10">
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary/50 rounded-full transition-colors duration-200"
          >
            <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="flex-1 text-center">
            <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Concepto: <span className="text-foreground">{partnerLetter?.weeklyWord}</span>
            </p>
          </div>
          <div className="w-9" /> {/* Spacer for centering */}
        </div>

        {/* Letter content with modern typography */}
        <div className="p-8 md:p-12">


          <div
            className="text-foreground leading-loose text-lg md:text-xl font-light tracking-wide"
          >
            {partnerLetter?.contentHTML}
          </div>
          {partnerLetter?.song && (
            <div className="mt-12 border-t border-border/30 pt-8">
              <div className="flex flex-col items-center gap-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Soundtrack</p>
                <div className="w-full max-w-sm bg-card border border-border/50 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <div className="relative aspect-video">
                    <iframe
                      width="100%"
                      height="100%"
                      src={`https://www.youtube.com/embed/${partnerLetter.song.videoId}?controls=1&modestbranding=1&rel=0`}
                      title={partnerLetter.song.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0"
                    ></iframe>
                  </div>
                  <div className="p-3 bg-muted/20">
                    <p className="text-sm font-medium truncate text-center">{partnerLetter.song.title}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Reactions footer */}
        <div className="sticky bottom-0 bg-card/95 border-t border-border/50 p-6">
          <div className="flex justify-center gap-4">
            {reactionEmojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className={`text-2xl p-4 rounded-2xl transition-all duration-300 ${selectedReaction === emoji
                  ? "bg-secondary scale-110 shadow-sm"
                  : "hover:bg-secondary/50 hover:scale-105"
                  }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div >
  )
}

export function Letter({ onClick, hasPartnerLetter, isRead }: { onClick: () => void; hasPartnerLetter: boolean; isRead?: boolean }) {
  return (
    <Card
      onClick={onClick}
      className={`p-12 text-center cursor-pointer transition-all duration-500 group ${isRead
        ? "bg-secondary/10 border-dashed border-secondary hover:bg-secondary/20"
        : "hover:shadow-md bg-card border-none shadow-sm"
        }`}
    >
      <div className={`text-5xl mb-6 transition-transform duration-500 ${!isRead && "group-hover:scale-110"}`}>
        {isRead ? "📨" : "✉️"}
      </div>
      <p className={`text-lg font-light tracking-wide ${isRead ? "text-muted-foreground" : "text-foreground"}`}>
        {isRead ? "Leído" : "Nueva carta"}
      </p>
      <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        {isRead ? "Volver a leer" : "Abrir sobre"}
      </p>
    </Card>
  )
}

export default LetterReader
