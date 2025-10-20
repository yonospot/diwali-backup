"use client"

import type React from "react"
import { useEffect, useState } from "react"

interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  color: string
  size: number
}

interface FireworksProps {
  trigger?: boolean
}

export default function Fireworks({ trigger = true }: FireworksProps) {
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    if (!trigger) return

    const newParticles: Particle[] = []
    const colors = ["#FFD700", "#FFA500", "#FF6347", "#FF1493", "#00FF00", "#00CED1", "#FFB6C1"]

    for (let i = 0; i < 100; i++) {
      const angle = (i / 100) * Math.PI * 2
      const velocity = 10 + Math.random() * 15

      newParticles.push({
        id: i,
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 5 + Math.random() * 10,
      })
    }

    setParticles(newParticles)

    const timer = setTimeout(() => setParticles([]), 2500)
    return () => clearTimeout(timer)
  }, [trigger])

  return (
    <>
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="fixed pointer-events-none"
          style={
            {
              width: particle.size,
              height: particle.size,
              backgroundColor: particle.color,
              borderRadius: "50%",
              boxShadow: `0 0 ${particle.size * 1.5}px ${particle.color}`,
              left: particle.x,
              top: particle.y,
              animation: `firework 2.5s ease-out forwards`,
              "--tx": `${particle.vx * 120}px`,
              "--ty": `${particle.vy * 120}px`,
              zIndex: 9999,
            } as React.CSSProperties & { "--tx": string; "--ty": string }
          }
        />
      ))}
      <style>{`
        @keyframes firework {
          0% {
            transform: translate(0, 0);
            opacity: 1;
          }
          100% {
            transform: translate(var(--tx), var(--ty));
            opacity: 0;
          }
        }
      `}</style>
    </>
  )
}
