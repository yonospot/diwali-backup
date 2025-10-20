"use client"

import { useEffect, useState } from "react"
import SpinWheel from "@/components/spin-wheel"
import WinModal from "@/components/win-modal"

interface Sparkle {
  top: string
  left: string
  duration: string
  delay: string
}

export default function Home() {
  const [showModal, setShowModal] = useState(false)
  const [sparkles, setSparkles] = useState<Sparkle[]>([])

  const handleWin = () => setShowModal(true)
  const handleCloseModal = () => setShowModal(false)

  useEffect(() => {
    // Generate sparkles only after the page loads (client-side)
    const s = Array.from({ length: 20 }, () => ({
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      duration: `${2 + Math.random() * 3}s`,
      delay: `${Math.random() * 2}s`,
    }))
    setSparkles(s)
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-900 via-orange-800 to-red-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {sparkles.map((s, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-yellow-300 rounded-full animate-pulse"
            style={{
              top: s.top,
              left: s.left,
              animation: `twinkle ${s.duration} infinite`,
              animationDelay: s.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-bold text-yellow-300 mb-2 drop-shadow-lg">🪔 दिवाली 🪔</h1>
          <p className="text-xl text-yellow-100 drop-shadow-md">Spin the Wheel & Win Amazing Prizes!</p>
        </div>

        <SpinWheel onWin={handleWin} />
      </div>

      {showModal && <WinModal onClose={handleCloseModal} />}

      <style jsx>{`
        @keyframes twinkle {
          0%, 100% {
            opacity: 0.3;
          }
          50% {
            opacity: 1;
          }
        }
      `}</style>
    </main>
  )
}
