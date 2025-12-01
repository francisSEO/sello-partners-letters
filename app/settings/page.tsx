'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/auth-provider'
import { getUserProfile, linkPartners, unlinkPartners, getPartnerProfile } from '@/lib/firestore-utils'
import { Card } from '@/components/ui/card'
import { useRouter } from 'next/navigation'

export default function SettingsPage() {
    const { user, loading: authLoading } = useAuth()
    const router = useRouter()
    const [userProfile, setUserProfile] = useState<any>(null)
    const [partnerProfile, setPartnerProfile] = useState<any>(null)
    const [partnerEmail, setPartnerEmail] = useState('')
    const [loading, setLoading] = useState(true)
    const [processing, setProcessing] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    useEffect(() => {
        if (authLoading) return

        if (!user) {
            router.push('/')
            return
        }

        const loadData = async () => {
            try {
                const profile = await getUserProfile(user.uid)
                setUserProfile(profile)

                if (profile?.partnerId) {
                    const partner = await getPartnerProfile(profile.partnerId)
                    setPartnerProfile(partner)
                }
            } catch (error) {
                console.error('Error loading profile:', error)
            } finally {
                setLoading(false)
            }
        }

        loadData()
    }, [user, authLoading, router])

    const handleLinkPartner = async () => {
        if (!user || !partnerEmail.trim()) return

        setProcessing(true)
        setMessage(null)

        try {
            const result = await linkPartners(user.uid, partnerEmail.trim())

            if (result.success) {
                setMessage({ type: 'success', text: '¡Emparejamiento exitoso! Recargando...' })
                setTimeout(() => window.location.reload(), 1500)
            } else {
                setMessage({ type: 'error', text: result.error || 'Error al emparejar' })
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Error al emparejar usuarios' })
        } finally {
            setProcessing(false)
        }
    }

    const handleUnlinkPartner = async () => {
        if (!user || !userProfile?.partnerId) return

        if (!confirm('¿Estás seguro de que quieres desemparejar? Ambos perderéis la conexión.')) {
            return
        }

        setProcessing(true)
        setMessage(null)

        try {
            await unlinkPartners(user.uid, userProfile.partnerId)
            setMessage({ type: 'success', text: 'Desemparejamiento exitoso. Recargando...' })
            setTimeout(() => window.location.reload(), 1500)
        } catch (error) {
            setMessage({ type: 'error', text: 'Error al desemparejar' })
        } finally {
            setProcessing(false)
        }
    }

    if (authLoading || loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-muted-foreground">Cargando...</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
            <div className="max-w-2xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.push('/')}
                        className="cursor-pointer mb-4 text-primary hover:text-primary/80 transition-smooth text-sm"
                    >
                        ← Volver
                    </button>
                    <h1 className="text-3xl font-light text-foreground">              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg> Configuración</h1>
                </div>

                {/* User Info */}
                <Card className="p-6 mb-6">
                    <h2 className="text-lg font-medium mb-4">Tu información</h2>
                    <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">Nombre:</span>
                            <span className="font-medium">{userProfile?.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">Email:</span>
                            <span className="font-medium">{userProfile?.email}</span>
                        </div>
                    </div>
                </Card>

                {/* Partner Section */}
                <Card className="p-6">
                    <h2 className="text-lg font-medium mb-4">Emparejamiento</h2>

                    {partnerProfile ? (
                        <div className="space-y-4">
                            <div className="p-4 bg-secondary/20 rounded-lg">
                                <p className="text-sm text-muted-foreground mb-2">Emparejado con:</p>
                                <div className="flex items-center gap-3">
                                    {partnerProfile.photoURL && (
                                        <img
                                            src={partnerProfile.photoURL}
                                            alt={partnerProfile.name}
                                            className="w-12 h-12 rounded-full"
                                        />
                                    )}
                                    <div>
                                        <p className="font-medium">{partnerProfile.name}</p>
                                        <p className="text-sm text-muted-foreground">{partnerProfile.email}</p>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={handleUnlinkPartner}
                                disabled={processing}
                                className="w-full py-3 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
                            >
                                {processing ? 'Procesando...' : 'Desemparejar'}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                                Para emparejar con alguien, introduce su email registrado:
                            </p>

                            <input
                                type="email"
                                value={partnerEmail}
                                onChange={(e) => setPartnerEmail(e.target.value)}
                                placeholder="email@ejemplo.com"
                                className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />

                            <button
                                onClick={handleLinkPartner}
                                disabled={processing || !partnerEmail.trim()}
                                className="w-full py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth font-medium"
                            >
                                {processing ? 'Procesando...' : '💕 Emparejar'}
                            </button>
                        </div>
                    )}

                    {message && (
                        <div
                            className={`mt-4 p-3 rounded-lg text-sm ${message.type === 'success'
                                ? 'bg-green-500/10 text-green-600 border border-green-500/20'
                                : 'bg-red-500/10 text-red-600 border border-red-500/20'
                                }`}
                        >
                            {message.text}
                        </div>
                    )}
                </Card>

                {/* Instructions */}
                <Card className="p-6 mt-6 bg-muted/30">
                    <h3 className="text-sm font-medium mb-2">ℹ️ Cómo funciona</h3>
                    <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Cada usuario necesita registrarse con su email</li>
                        <li>• Introduce el email de tu pareja para emparejaros</li>
                        <li>• Solo podéis leer las cartas cuando ambos hayáis escrito</li>
                        <li>• Podéis desemparejaros en cualquier momento</li>
                    </ul>
                </Card>
            </div>
        </div>
    )
}
