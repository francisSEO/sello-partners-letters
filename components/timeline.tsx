"use client"

import { useEffect, useState } from "react"
import { getUserWeeksHistory, formatWeekDisplay } from "@/lib/firestore-utils"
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
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500">
      <h2 className="text-xs font-medium tracking-wider text-muted-foreground uppercase mb-4 pl-1">Archivo</h2>
      {weeks.map((week) => (
        <Card key={week.weekId} className="p-5 border-none shadow-sm bg-card/50 hover:bg-card transition-colors duration-300 group">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{formatWeekDisplay(week.weekId)}</p>
              <p className="text-xs text-muted-foreground mt-1 font-light tracking-wide">
                {week.weeklyWord ? week.weeklyWord : "Sin concepto"}
              </p>
            </div>
            {week.reactionEmoji && <div className="text-xl opacity-70 group-hover:opacity-100 transition-opacity">{week.reactionEmoji}</div>}
          </div>
        </Card>
      ))}
    </div>
  )
}
