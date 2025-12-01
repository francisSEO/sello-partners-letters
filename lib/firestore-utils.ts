import { db, storage } from "./firebase"
import { collection, doc, setDoc, getDoc, getDocs, updateDoc, deleteDoc, serverTimestamp, deleteField } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"

export interface Letter {
  contentHTML: string
  createdAt: any
  reactionEmoji?: string
  weeklyWord: string
  imageUrl?: string
  read?: boolean
}

export interface UserProfile {
  name: string
  email: string
  photoURL?: string
  partnerId?: string
  pairingToken?: string
}

// Get current week in format: 2025-W04
export const getCurrentWeekId = () => {
  const now = new Date()
  const year = now.getFullYear()
  const start = new Date(year, 0, 1)
  const diff = now.getTime() - start.getTime()
  const oneDay = 1000 * 60 * 60 * 24
  const day = Math.floor(diff / oneDay)
  const week = Math.ceil((day + 1) / 7)
  return `${year}-W${String(week).padStart(2, "0")}`
}

// Format week ID to readable string (e.g. "1ª semana de Noviembre")
export const formatWeekDisplay = (weekId: string) => {
  try {
    const [yearStr, weekStr] = weekId.split("-W")
    const year = parseInt(yearStr)
    const week = parseInt(weekStr)

    // Calculate start date of the week (based on getCurrentWeekId logic)
    const d = new Date(year, 0, 1)
    d.setDate(d.getDate() + (week - 1) * 7)

    const monthNames = [
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
      "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ]

    const month = monthNames[d.getMonth()]
    const dayOfMonth = d.getDate()
    const weekOfMonth = Math.ceil(dayOfMonth / 7)

    return `${weekOfMonth}ª semana de ${month}`
  } catch (e) {
    return weekId
  }
}

// Save user profile
export const saveUserProfile = async (userId: string, profile: UserProfile) => {
  await setDoc(doc(db, "users", userId), profile, { merge: true })
}

// Get user profile
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const docSnap = await getDoc(doc(db, "users", userId))
  return docSnap.exists() ? (docSnap.data() as UserProfile) : null
}

// Save letter
export const saveLetter = async (userId: string, weekId: string, letter: Letter) => {
  // Remove undefined fields as Firestore doesn't support them
  const cleanLetter = Object.fromEntries(
    Object.entries(letter).filter(([_, v]) => v !== undefined)
  )

  const letterRef = doc(db, `weeks/${weekId}/letters/${userId}`)
  await setDoc(
    letterRef,
    {
      ...cleanLetter,
      createdAt: serverTimestamp(),
    },
    { merge: true },
  )
}

// Get letter
export const getLetter = async (userId: string, weekId: string): Promise<Letter | null> => {
  const letterRef = doc(db, `weeks/${weekId}/letters/${userId}`)
  const docSnap = await getDoc(letterRef)
  return docSnap.exists() ? (docSnap.data() as Letter) : null
}

// Get both letters for a week
export const getWeekLetters = async (weekId: string) => {
  const lettersRef = collection(db, `weeks/${weekId}/letters`)
  const snapshot = await getDocs(lettersRef)
  const letters: Record<string, Letter> = {}
  snapshot.forEach((doc) => {
    letters[doc.id] = doc.data() as Letter
  })
  return letters
}

// Update reaction
export const updateReaction = async (userId: string, weekId: string, partnerId: string, emoji: string) => {
  const letterRef = doc(db, `weeks/${weekId}/letters/${partnerId}`)
  await updateDoc(letterRef, { reactionEmoji: emoji })
}

// Mark letter as read
export const markLetterAsRead = async (weekId: string, partnerId: string) => {
  const letterRef = doc(db, `weeks/${weekId}/letters/${partnerId}`)
  await updateDoc(letterRef, { read: true })
}

// Upload image
export const uploadImage = async (userId: string, weekId: string, file: File): Promise<string> => {
  const storageRef = ref(storage, `letters/${userId}/${weekId}/${file.name}`)
  await uploadBytes(storageRef, file)
  return await getDownloadURL(storageRef)
}

// Get all weeks with letters
export const getUserWeeksHistory = async (userId: string) => {
  const weeksRef = collection(db, "weeks")
  const snapshot = await getDocs(weeksRef)
  const weeksWithLetters: any[] = []

  for (const weekDoc of snapshot.docs) {
    const weekId = weekDoc.id
    const lettersRef = collection(db, `weeks/${weekId}/letters`)
    const lettersSnapshot = await getDocs(lettersRef)

    let userLetterData: any = null
    lettersSnapshot.forEach((doc) => {
      if (doc.id === userId) {
        userLetterData = { ...doc.data(), letterId: doc.id }
      }
    })

    if (userLetterData) {
      weeksWithLetters.push({
        weekId,
        ...userLetterData,
      })
    }
  }

  return weeksWithLetters.sort((a, b) => b.weekId.localeCompare(a.weekId))
}

// Link two users as partners
export const linkPartners = async (userId: string, partnerEmail: string): Promise<{ success: boolean; error?: string }> => {
  try {
    // Find user by email
    const usersRef = collection(db, "users")
    const snapshot = await getDocs(usersRef)

    let partnerId: string | null = null
    snapshot.forEach((doc) => {
      if (doc.data().email === partnerEmail) {
        partnerId = doc.id
      }
    })

    if (!partnerId) {
      return { success: false, error: "No se encontró ningún usuario con ese email" }
    }

    if (partnerId === userId) {
      return { success: false, error: "No puedes emparejarte contigo mismo" }
    }

    // Update both users
    await updateDoc(doc(db, "users", userId), { partnerId })
    await updateDoc(doc(db, "users", partnerId), { partnerId: userId })

    return { success: true }
  } catch (error) {
    console.error("Error linking partners:", error)
    return { success: false, error: "Error al emparejar usuarios" }
  }
}

// Unlink partners
export const unlinkPartners = async (userId: string, partnerId: string) => {
  await updateDoc(doc(db, "users", userId), { partnerId: null })
  await updateDoc(doc(db, "users", partnerId), { partnerId: null })
}

// Get partner profile
export const getPartnerProfile = async (partnerId: string): Promise<UserProfile | null> => {
  return await getUserProfile(partnerId)
}

// Generate pairing token and link
export const generatePairingToken = async (userId: string): Promise<string> => {
  // Generate a unique token
  const token = `${userId}-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`
  
  // Save token to user profile (use setDoc with merge to handle case where profile doesn't exist yet)
  const userRef = doc(db, "users", userId)
  const userSnap = await getDoc(userRef)
  
  if (userSnap.exists()) {
    await updateDoc(userRef, { pairingToken: token })
  } else {
    // If profile doesn't exist, create it with the token
    await setDoc(userRef, { pairingToken: token }, { merge: true })
  }
  
  return token
}

// Get pairing token for user
export const getPairingToken = async (userId: string): Promise<string | null> => {
  const profile = await getUserProfile(userId)
  return profile?.pairingToken || null
}

// Link partners using token (for automatic pairing when second user registers)
export const linkPartnersByToken = async (newUserId: string, token: string): Promise<{ success: boolean; error?: string }> => {
  try {
    // Find user with this token
    const usersRef = collection(db, "users")
    const snapshot = await getDocs(usersRef)

    let partnerId: string | null = null
    snapshot.forEach((doc) => {
      const data = doc.data()
      if (data.pairingToken === token && doc.id !== newUserId) {
        partnerId = doc.id
      }
    })

    if (!partnerId) {
      return { success: false, error: "Token de emparejamiento inválido o expirado" }
    }

    // Check if partner already has a partner
    const partnerProfile = await getUserProfile(partnerId)
    if (partnerProfile?.partnerId) {
      return { success: false, error: "Este usuario ya está emparejado con otra persona" }
    }

    // Link both users
    await updateDoc(doc(db, "users", newUserId), { 
      partnerId,
      pairingToken: deleteField() // Remove token after successful pairing
    })
    await updateDoc(doc(db, "users", partnerId), { 
      partnerId: newUserId,
      pairingToken: deleteField() // Remove token after successful pairing
    })

    return { success: true }
  } catch (error) {
    console.error("Error linking partners by token:", error)
    return { success: false, error: "Error al emparejar usuarios" }
  }
}

// Delete all letters for a user
export const deleteAllUserLetters = async (userId: string): Promise<void> => {
  const weeksRef = collection(db, "weeks")
  const snapshot = await getDocs(weeksRef)

  const deletePromises: Promise<void>[] = []

  for (const weekDoc of snapshot.docs) {
    const weekId = weekDoc.id
    const letterRef = doc(db, `weeks/${weekId}/letters/${userId}`)
    const letterSnap = await getDoc(letterRef)
    
    if (letterSnap.exists()) {
      deletePromises.push(deleteDoc(letterRef))
    }
  }

  await Promise.all(deletePromises)
}
