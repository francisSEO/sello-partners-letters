"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { useAuth } from "./auth-provider"
import { saveLetter } from "@/lib/firestore-utils"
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
  const [saving, setSaving] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [selectedSong, setSelectedSong] = useState<{ videoId: string, title: string, thumbnail: string } | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [showSearchResults, setShowSearchResults] = useState(false)

  const searchContainerRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px"
    }
  }, [content])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSearchResults(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])



  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    setIsSearching(true)
    setShowSearchResults(true)
    try {
      const res = await fetch(`/api/youtube-search?q=${encodeURIComponent(searchQuery)}`)
      const data = await res.json()
      if (data.videos) {
        setSearchResults(data.videos)
      }
    } catch (error) {
      console.error("Error searching songs:", error)
    } finally {
      setIsSearching(false)
    }
  }

  const selectSong = (song: any) => {
    setSelectedSong(song)
    setShowSearchResults(false)
    setSearchQuery("")
  }

  const handleSave = async () => {
    if (!user || !content.trim()) return

    setSaving(true)
    try {
      await saveLetter(user.uid, weekId, {
        contentHTML: content,
        weeklyWord,
        song: selectedSong || undefined,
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
      <div className="w-full max-w-4xl h-[90vh] relative">
        <div className="h-full flex flex-col bg-card rounded-xl shadow-2xl border border-[#e6e1d8] overflow-hidden relative">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-0 right-0 p-4 text-muted-foreground hover:text-foreground z-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>

          <div className="flex-1 overflow-y-auto p-8 md:p-16 relative scroll-smooth">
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
              <div className="min-h-[220px]">
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Esta semana..."
                  className="w-full min-h-[220px] bg-transparent border-none resize-none focus:outline-none text-4xl leading-[2rem] text-foreground/80 placeholder:text-muted-foreground/30 pt-4 overflow-hidden"
                  style={{ fontFamily: 'var(--font-handwriting), cursive' }}
                />
              </div>



              {/* Song Search */}
              <div className="pt-8" ref={searchContainerRef}>
                {!selectedSong ? (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        placeholder="Recomienda una canción o vídeo..."
                        className="flex-1 bg-transparent border-b border-muted-foreground/30 py-2 focus:outline-none focus:border-primary transition-colors placeholder:text-muted-foreground/50"
                      />
                      <button
                        onClick={handleSearch}
                        disabled={isSearching || !searchQuery.trim()}
                        className="p-2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                      >
                        {isSearching ? (
                          <span className="animate-spin block">↻</span>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                        )}
                      </button>
                    </div>

                    {showSearchResults && searchResults.length > 0 && (
                      <div className="bg-background/80 backdrop-blur-sm rounded-lg border border-border shadow-lg overflow-hidden">
                        {searchResults.map((video) => (
                          <button
                            key={video.videoId}
                            onClick={() => selectSong(video)}
                            className="w-full flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors text-left"
                          >
                            <img src={video.thumbnail} alt="" className="w-12 h-9 object-cover rounded" />
                            <span className="text-sm font-medium line-clamp-1">{video.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-4 bg-muted/30 p-3 rounded-lg border border-border/50">
                    <div className="relative w-12 h-12 flex-shrink-0 bg-black rounded overflow-hidden flex items-center justify-center">
                      <img src={selectedSong.thumbnail} alt="" className="w-full h-full object-cover opacity-70" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center">
                          <div className="w-0 h-0 border-t-[3px] border-t-transparent border-l-[6px] border-l-white border-b-[3px] border-b-transparent ml-0.5"></div>
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Soundtrack</p>
                      <p className="text-sm font-medium truncate">{selectedSong.title}</p>
                    </div>
                    <button
                      onClick={() => setSelectedSong(null)}
                      className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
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
    </div>
  )
}
