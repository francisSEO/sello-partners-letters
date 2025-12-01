'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/auth-provider'
import { getUserProfile, unlinkPartners, getPartnerProfile, generatePairingToken, getPairingToken, deleteAllUserLetters } from '@/lib/firestore-utils'
import { Card } from '@/components/ui/card'
import { useRouter } from 'next/navigation'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export default function SettingsPage() {
    const { user, loading: authLoading } = useAuth()
    const router = useRouter()
    const [userProfile, setUserProfile] = useState<any>(null)
    const [partnerProfile, setPartnerProfile] = useState<any>(null)
    const [pairingLink, setPairingLink] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [processing, setProcessing] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [deleteConfirmText, setDeleteConfirmText] = useState('')
    const [linkError, setLinkError] = useState(false)

    useEffect(() => {
        if (authLoading) return

        if (!user) {
            router.push('/')
            return
        }

        const loadProfileData = async (profile: any) => {
            if (profile?.partnerId) {
                const partner = await getPartnerProfile(profile.partnerId)
                if (partner) {
                    setPartnerProfile(partner)
                    setPairingLink(null) // Clear link if already paired
                } else {
                    console.error('Partner profile not found for partnerId:', profile.partnerId)
                }
            } else {
                // Generate or get pairing token
                try {
                    let token = await getPairingToken(user.uid)
                    if (!token) {
                        token = await generatePairingToken(user.uid)
                    }
                    if (token) {
                        const baseUrl = window.location.origin
                        setPairingLink(`${baseUrl}/?pair=${token}`)
                        setLinkError(false)
                    } else {
                        console.error('Failed to generate pairing token')
                        // Fallback: generate a new token
                        try {
                            const newToken = await generatePairingToken(user.uid)
                            if (newToken) {
                                const baseUrl = window.location.origin
                                setPairingLink(`${baseUrl}/?pair=${newToken}`)
                                setLinkError(false)
                            } else {
                                setLinkError(true)
                            }
                        } catch (fallbackError) {
                            console.error('Error in fallback token generation:', fallbackError)
                            setLinkError(true)
                        }
                    }
                } catch (tokenError) {
                    console.error('Error generating token:', tokenError)
                    // Try to generate a new token as fallback
                    try {
                        const newToken = await generatePairingToken(user.uid)
                        if (newToken) {
                            const baseUrl = window.location.origin
                            setPairingLink(`${baseUrl}/?pair=${newToken}`)
                            setLinkError(false)
                        } else {
                            setLinkError(true)
                        }
                    } catch (fallbackError) {
                        console.error('Error in fallback token generation:', fallbackError)
                        setLinkError(true)
                    }
                }
            }
        }

        const loadData = async () => {
            try {
                setLinkError(false) // Reset error state
                // Reload profile to ensure we have the latest data including partnerId
                const profile = await getUserProfile(user.uid)
                setUserProfile(profile)
                await loadProfileData(profile)
            } catch (error) {
                console.error('Error loading profile:', error)
                setLinkError(true)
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
                await loadProfileData(updatedProfile as any)
            }
        }, (error) => {
            console.error("Error listening to user profile:", error)
        })

        return () => {
            unsubscribe()
        }
    }, [user, authLoading, router])

    const handleCopyLink = async () => {
        if (!pairingLink) return
        try {
            await navigator.clipboard.writeText(pairingLink)
            setMessage({ type: 'success', text: '¡Link copiado al portapapeles!' })
            setTimeout(() => setMessage(null), 3000)
        } catch (error) {
            setMessage({ type: 'error', text: 'Error al copiar el link' })
        }
    }

    const handleRegenerateLink = async () => {
        if (!user) return
        setProcessing(true)
        setMessage(null)
        setLinkError(false)
        try {
            const token = await generatePairingToken(user.uid)
            if (token) {
                const baseUrl = window.location.origin
                setPairingLink(`${baseUrl}/?pair=${token}`)
                setLinkError(false)
                setMessage({ type: 'success', text: 'Link generado correctamente' })
                setTimeout(() => setMessage(null), 3000)
            } else {
                setLinkError(true)
                setMessage({ type: 'error', text: 'Error al generar el link' })
            }
        } catch (error) {
            console.error('Error regenerating link:', error)
            setLinkError(true)
            setMessage({ type: 'error', text: 'Error al regenerar el link' })
        } finally {
            setProcessing(false)
        }
    }

    const handleDeleteAllLetters = async () => {
        if (!user) return

        if (!showDeleteConfirm) {
            setShowDeleteConfirm(true)
            return
        }

        if (deleteConfirmText !== 'ELIMINAR') {
            setMessage({ type: 'error', text: 'Por favor, escribe "ELIMINAR" para confirmar' })
            return
        }

        setProcessing(true)
        setMessage(null)

        try {
            await deleteAllUserLetters(user.uid)
            setMessage({ type: 'success', text: 'Todas tus cartas han sido eliminadas. Recargando...' })
            setShowDeleteConfirm(false)
            setDeleteConfirmText('')
            setTimeout(() => window.location.reload(), 1500)
        } catch (error) {
            setMessage({ type: 'error', text: 'Error al eliminar las cartas' })
        } finally {
            setProcessing(false)
        }
    }

    const handleUnlinkPartner = async () => {
        if (!user || !userProfile?.partnerId) return

        if (!confirm('¿Estás seguro de que quieres desincronizar? Ambos perderéis la conexión.')) {
            return
        }

        setProcessing(true)
        setMessage(null)

        try {
            await unlinkPartners(user.uid, userProfile.partnerId)
            setMessage({ type: 'success', text: 'Desincronización exitosa. Recargando...' })
            setTimeout(() => window.location.reload(), 1500)
        } catch (error) {
            setMessage({ type: 'error', text: 'Error al desincronizar' })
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
                        className="cursor-pointer mb-4 text-primary hover:text-primary transition-smooth text-sm"
                    >
                        ← Volver
                    </button>
                    <h1 className="text-3xl font-light text-foreground">
                        Configuración</h1>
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
                                <p className="text-sm text-muted-foreground mb-2">Sincronizado con:</p>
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
                                className="w-full py-3 cursor-pointer color-white bg-destructive rounded-full hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
                            >
                                {processing ? 'Procesando...' : 'Desincronizar'}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                                Comparte este link con la persona con la que quieres sincronizarte. Cuando se registre, se sincronizará automáticamente:
                            </p>

                            {loading ? (
                                <div className="flex items-center justify-center py-4">
                                    <p className="text-sm text-muted-foreground">Generando link...</p>
                                </div>
                            ) : pairingLink ? (
                                <div className="space-y-2">
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={pairingLink}
                                            readOnly
                                            className="flex-1 px-4 py-3 rounded-lg border border-border bg-card text-foreground text-sm"
                                        />
                                        <button
                                            onClick={handleCopyLink}
                                            disabled={processing}
                                            className="px-4 py-3 bg-foreground text-primary rounded-lg hover:bg-primary/90 transition-smooth font-medium whitespace-nowrap disabled:opacity-50"
                                        >
                                            Copiar
                                        </button>
                                    </div>
                                    <button
                                        onClick={handleRegenerateLink}
                                        disabled={processing}
                                        className="w-full py-2 text-sm text-muted-foreground hover:text-foreground transition-smooth disabled:opacity-50"
                                    >
                                        Regenerar link
                                    </button>
                                </div>
                            ) : linkError ? (
                                <div className="space-y-2">
                                    <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                                        <p className="text-sm text-yellow-600 mb-2">
                                            Error al generar el link.
                                        </p>
                                    </div>
                                    <button
                                        onClick={handleRegenerateLink}
                                        disabled={processing}
                                        className="w-full py-3 bg-foreground text-primary rounded-lg hover:bg-primary/90 transition-smooth font-medium disabled:opacity-50"
                                    >
                                        {processing ? 'Generando...' : 'Generar link'}
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <button
                                        onClick={handleRegenerateLink}
                                        disabled={processing}
                                        className="w-full py-3 bg-foreground text-primary rounded-lg hover:bg-primary/90 transition-smooth font-medium disabled:opacity-50"
                                    >
                                        {processing ? 'Generando...' : 'Generar link'}
                                    </button>
                                </div>
                            )}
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

                {/* Delete All Letters Section */}
                <Card className="p-6 mt-6 border-destructive/50">
                    <h2 className="text-lg font-medium mb-4 text-destructive">Zona de peligro</h2>
                    
                    {!showDeleteConfirm ? (
                        <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                                Eliminar todas tus cartas de forma permanente. Esta acción no se puede deshacer.
                            </p>
                            <button
                                onClick={handleDeleteAllLetters}
                                disabled={processing}
                                className="w-full py-3 bg-destructive text-destructive-primary color-white rounded-full cursor-pointer hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
                            >
                                Eliminar todas mis cartas
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                                Esta acción eliminará todas tus cartas de forma permanente y no se puede deshacer.
                            </p>
                            <p className="text-sm font-medium text-destructive">
                                Escribe "ELIMINAR" para confirmar:
                            </p>
                            <input
                                type="text"
                                value={deleteConfirmText}
                                onChange={(e) => setDeleteConfirmText(e.target.value)}
                                placeholder="ELIMINAR"
                                className="w-full px-4 py-3 rounded-lg border border-destructive/50 bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-destructive/50"
                            />
                            <div className="flex gap-2">
                                <button
                                    onClick={handleDeleteAllLetters}
                                    disabled={processing || deleteConfirmText !== 'ELIMINAR'}
                                    className="flex-1 py-3 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
                                >
                                    {processing ? 'Eliminando...' : 'Confirmar eliminación'}
                                </button>
                                <button
                                    onClick={() => {
                                        setShowDeleteConfirm(false)
                                        setDeleteConfirmText('')
                                    }}
                                    disabled={processing}
                                    className="flex-1 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    )}
                </Card>

                {/* Instructions */}
                <Card className="p-6 mt-6 bg-muted/0">
                    <h3 className="text-sm font-medium mb-2">ℹ️ Cómo funciona</h3>
                    <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Comparte el link de emparejamiento con la persona con la que quieres sincronizarte</li>
                        <li>• Cuando se registre usando ese link, se sincronizará automáticamente</li>
                        <li>• Solo podéis leer las cartas cuando ambos hayáis escrito</li>
                        <li>• Podéis desincronizaros en cualquier momento</li>
                    </ul>
                </Card>
            </div>
        </div>
    )
}
