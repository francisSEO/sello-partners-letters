import confetti from "canvas-confetti"

export const triggerConfetti = () => {
    const duration = 3000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }

    const randomInRange = (min: number, max: number) => {
        return Math.random() * (max - min) + min
    }

    const interval: any = setInterval(() => {
        const timeLeft = animationEnd - Date.now()

        if (timeLeft <= 0) {
            return clearInterval(interval)
        }

        const particleCount = 50 * (timeLeft / duration)

        confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        })
        confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        })
    }, 250)
}

export const triggerEmojiConfetti = (emoji: string) => {
    const duration = 3000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 }

    const randomInRange = (min: number, max: number) => {
        return Math.random() * (max - min) + min
    }

    // Create a scalar for emoji size
    const scalar = 2

    // We use the 'shape' property with a custom shape if possible, but canvas-confetti
    // doesn't support text shapes out of the box easily.
    // Instead, we'll use a DOM-based approach for emojis which is often smoother for text.

    const container = document.createElement('div')
    container.style.position = 'fixed'
    container.style.top = '0'
    container.style.left = '0'
    container.style.width = '100%'
    container.style.height = '100%'
    container.style.pointerEvents = 'none'
    container.style.zIndex = '9999'
    container.style.overflow = 'hidden'
    document.body.appendChild(container)

    const createEmoji = () => {
        const el = document.createElement('div')
        el.innerText = emoji
        el.style.position = 'absolute'
        el.style.fontSize = Math.random() * 20 + 20 + 'px'
        el.style.left = Math.random() * 100 + 'vw'
        el.style.top = '-50px'
        el.style.transform = `rotate(${Math.random() * 360}deg)`
        el.style.transition = `top ${Math.random() * 2 + 3}s ease-in, transform ${Math.random() * 2 + 3}s linear`

        container.appendChild(el)

        // Trigger animation
        requestAnimationFrame(() => {
            el.style.top = '110vh'
            el.style.transform = `rotate(${Math.random() * 360 + 360}deg)`
        })

        // Remove after animation
        setTimeout(() => {
            el.remove()
        }, 5000)
    }

    // Burst of emojis
    for (let i = 0; i < 50; i++) {
        setTimeout(createEmoji, Math.random() * 2000)
    }

    // Clean up container
    setTimeout(() => {
        container.remove()
    }, 6000)
}
