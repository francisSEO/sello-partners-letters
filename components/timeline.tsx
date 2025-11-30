"use client"

import { useEffect, useState } from "react"
import { getUserWeeksHistory } from "@/lib/firestore-utils"
import { Card } from "@/components/ui/card"

export default function Timeline({ userId }: { userId: string }) {
  const [weeks, setWeeks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const history = await getUserWeeksHistory(userId)
        setWeeks(history)
      } catch (error) {
        console.error("Error loading history:", error)
      } finally {
        setLoading(false)
      }
    }

    loadHistory()
  }, [userId])

  if (loading) {
    return <p className="text-muted-foreground">Cargando historial...</p>
  }

  if (weeks.length === 0) {
    return <p className="text-center text-muted-foreground py-8">Aún no hay cartas. ¡Comienza a escribir!</p>
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-medium text-muted-foreground mb-4">📚 Historial</h2>
      {weeks.map((week) => (
        <Card key={week.weekId} className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">{week.weekId}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {week.weeklyWord ? `"${week.weeklyWord}"` : "Sin palabra"}
              </p>
            </div>
            {week.reactionEmoji && <div className="text-2xl">{week.reactionEmoji}</div>}
          </div>
        </Card>
      ))}
    </div>
  )
}
