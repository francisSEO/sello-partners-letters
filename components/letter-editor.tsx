"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useAuth } from "./auth-provider"
import { saveLetter, uploadImage } from "@/lib/firestore-utils"
import { triggerConfetti } from "@/lib/confetti"
import { Card } from "@/components/ui/card"

interface LetterEditorProps {
  weekId: string
  onSave?: () => void
  onClose?: () => void
}

export function LetterEditor({ weekId, onSave, onClose }: LetterEditorProps) {
  const { user } = useAuth()
  const [content, setContent] = useState("")
  const [weeklyWord, setWeeklyWord] = useState("")
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith("image/")) {
      setImage(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSave = async () => {
    if (!user || !content.trim()) return

    setSaving(true)
    try {
      let imageUrl: string | undefined

      if (image) {
        imageUrl = await uploadImage(user.uid, weekId, image)
      }

      await saveLetter(user.uid, weekId, {
        contentHTML: content,
        weeklyWord,
        imageUrl,
      } as any)

      triggerConfetti()
      onSave?.()
    } catch (error) {
      console.error("Error saving letter:", error)
      alert("Error al guardar la carta")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-4xl h-[90vh] flex flex-col relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-0 right-0 p-4 text-muted-foreground hover:text-foreground z-10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
        </button>

        <div className="flex-1 overflow-y-auto rounded-xl bg-card shadow-2xl border border-[#e6e1d8] p-8 md:p-16 relative scroll-padding">
          {/* Paper Texture/Lines Effect */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
            style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px)', backgroundSize: '100% 2rem', marginTop: '4rem' }}>
          </div>

          <div className="max-w-2xl mx-auto space-y-8 relative z-10">
            {/* Header */}


            {/* Weekly Word Input */}
            <div className="relative group">
              <input
                type="text"
                value={weeklyWord}
                onChange={(e) => setWeeklyWord(e.target.value)}
                placeholder="Concepto de la semana"
                className="w-full uppercase bg-transparent py-2 text-center text-l focus:outline-none focus:border-primary transition-colors placeholder:text-muted-foreground/50"
                style={{ fontFamily: 'var(--font-display), serif' }}
              />
            </div>

            {/* Main Editor */}
            <div className="min-h-[400px]">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Esta semana..."
                className="w-full h-full min-h-[400px] bg-transparent border-none resize-none focus:outline-none text-4xl leading-[2rem] text-foreground/80 placeholder:text-muted-foreground/30 pt-4"
                style={{ fontFamily: 'var(--font-handwriting), cursive' }}
              />
            </div>

            {/* Image Upload - Minimal */}
            <div className="pt-8 border-t border-muted-foreground/10">
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />

              {!imagePreview ? (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
                  Adjuntar un recuerdo visual
                </button>
              ) : (
                <div className="relative inline-block group">
                  <img
                    src={imagePreview}
                    alt="preview"
                    className="h-24 w-auto rounded-lg shadow-sm opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                  <button
                    onClick={() => {
                      setImage(null)
                      setImagePreview("")
                    }}
                    className="absolute -top-2 -right-2 bg-background shadow-sm rounded-full p-1 text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                  </button>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end pt-8">
              <button
                onClick={handleSave}
                disabled={saving || !content.trim()}
                className="px-8 py-3 bg-primary text-primary-foreground rounded-full hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md font-medium"
              >
                {saving ? "Sellando carta..." : "Sellar y enviar"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
