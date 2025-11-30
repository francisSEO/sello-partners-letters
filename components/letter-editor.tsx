"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useAuth } from "./auth-provider"
import { saveLetter, uploadImage } from "@/lib/firestore-utils"
import { Card } from "@/components/ui/card"

interface LetterEditorProps {
  weekId: string
  onSave?: () => void
}

export function LetterEditor({ weekId, onSave }: LetterEditorProps) {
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

      onSave?.()
    } catch (error) {
      console.error("Error saving letter:", error)
      alert("Error al guardar la carta")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-6 space-y-4">
        {/* Editor */}
        <div>
          <label className="block text-sm text-muted-foreground mb-2">Tu carta</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Escribe tu carta aquí... cuéntale cómo ha sido tu semana, tus sentimientos, tus sueños..."
            className="w-full h-48 p-4 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        {/* Weekly Word */}
        <div>
          <label className="block text-sm text-muted-foreground mb-2">Palabra de la semana</label>
          <input
            type="text"
            value={weeklyWord}
            onChange={(e) => setWeeklyWord(e.target.value)}
            placeholder="Ej: Esperanza, Gratitud, Amor..."
            className="w-full px-4 py-2 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm text-muted-foreground mb-2">Foto de la semana (opcional)</label>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-3 border-2 border-dashed border-border rounded-lg hover:bg-muted/50 transition-smooth text-muted-foreground hover:text-foreground"
          >
            {image ? "📷 Foto seleccionada" : "+ Añadir foto"}
          </button>
          {imagePreview && (
            <div className="mt-2 relative">
              <img
                src={imagePreview || "/placeholder.svg"}
                alt="preview"
                className="w-full h-32 object-cover rounded-lg"
              />
              <button
                onClick={() => {
                  setImage(null)
                  setImagePreview("")
                }}
                className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving || !content.trim()}
          className="w-full py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth font-medium"
        >
          {saving ? "⏳ Guardando..." : "💌 Guardar Carta"}
        </button>
      </Card>
    </div>
  )
}
