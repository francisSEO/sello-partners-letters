"use client"

import { useAuth } from "./auth-provider"
import { useEffect, useState } from "react"
import { ThemeToggle } from "./theme-toggle"

export default function LoginPage() {
  const { signInWithGoogle } = useAuth()
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      })
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        {/* Gradient Orbs */}
        <div
          className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-30 animate-float"
          style={{
            background: "radial-gradient(circle, oklch(0.65 0.15 320 / 0.4) 0%, transparent 70%)",
            left: `${mousePosition.x}%`,
            top: `${mousePosition.y}%`,
            transform: "translate(-50%, -50%)",
            transition: "left 0.3s ease-out, top 0.3s ease-out",
          }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20 animate-float-delayed"
          style={{
            background: "radial-gradient(circle, oklch(0.75 0.1 290 / 0.4) 0%, transparent 70%)",
            right: "10%",
            top: "20%",
          }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full blur-3xl opacity-25 animate-float-slow"
          style={{
            background: "radial-gradient(circle, oklch(0.7 0.12 340 / 0.4) 0%, transparent 70%)",
            left: "15%",
            bottom: "15%",
          }}
        />

        {/* Animated Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(oklch(0.25 0.05 280) 1px, transparent 1px),
              linear-gradient(90deg, oklch(0.25 0.05 280) 1px, transparent 1px)
            `,
            backgroundSize: "50px 50px",
            animation: "grid-move 20s linear infinite",
          }}
        />
      </div>

      {/* Theme Toggle */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="space-y-8 animate-fade-in-up">
          {/* Logo/Title Section */}
          <div className="text-center space-y-4">
            
            <div className="space-y-2">
              <h1 className="text-4xl md:text-5xl font-light tracking-tight text-foreground animate-fade-in-delayed">
                Letteo
              </h1>
              <p className="text-sm md:text-base text-muted-foreground font-light animate-fade-in-delayed-2 max-w-xs mx-auto leading-relaxed">
                Una carta a la semana. Un ritual vuestro.
              </p>
            </div>
          </div>

          {/* Login Button */}
          <div className="animate-fade-in-delayed-3">
            <button
              onClick={signInWithGoogle}
              className="cursor-pointer group relative w-full overflow-hidden rounded-full bg-foreground text-primary-foreground px-8 py-4 font-medium transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 active:scale-[0.98]"
            >
              {/* Animated Background */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              {/* Shine Effect */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              
              {/* Content */}
              <div className="relative flex items-center justify-center gap-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="-3 0 262 262"
                  preserveAspectRatio="xMidYMid"
                  className="transition-transform duration-300 group-hover:scale-110"
                >
                  <path
                    d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"
                    fill="#4285F4"
                  />
                  <path
                    d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"
                    fill="#34A853"
                  />
                  <path
                    d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782"
                    fill="#FBBC05"
                  />
                  <path
                    d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"
                    fill="#EB4335"
                  />
                </svg>
                <span className="text-base">Continuar con Google</span>
              </div>
            </button>
          </div>

          
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) translateX(0px);
          }
          33% {
            transform: translateY(-20px) translateX(10px);
          }
          66% {
            transform: translateY(10px) translateX(-10px);
          }
        }

        @keyframes float-delayed {
          0%, 100% {
            transform: translateY(0px) translateX(0px);
          }
          33% {
            transform: translateY(15px) translateX(-15px);
          }
          66% {
            transform: translateY(-10px) translateX(15px);
          }
        }

        @keyframes float-slow {
          0%, 100% {
            transform: translateY(0px) translateX(0px);
          }
          50% {
            transform: translateY(-15px) translateX(10px);
          }
        }

        @keyframes grid-move {
          0% {
            transform: translate(0, 0);
          }
          100% {
            transform: translate(50px, 50px);
          }
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-float {
          animation: float 8s ease-in-out infinite;
        }

        .animate-float-delayed {
          animation: float-delayed 10s ease-in-out infinite;
        }

        .animate-float-slow {
          animation: float-slow 12s ease-in-out infinite;
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out;
        }

        .animate-scale-in {
          animation: scale-in 0.6s ease-out;
        }

        .animate-fade-in-delayed {
          animation: fade-in-up 0.8s ease-out 0.2s both;
        }

        .animate-fade-in-delayed-2 {
          animation: fade-in-up 0.8s ease-out 0.4s both;
        }

        .animate-fade-in-delayed-3 {
          animation: fade-in-up 0.8s ease-out 0.6s both;
        }

        .animate-fade-in-delayed-4 {
          animation: fade-in-up 0.8s ease-out 0.8s both;
        }

        .animate-pulse-slow {
          animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  )
}
