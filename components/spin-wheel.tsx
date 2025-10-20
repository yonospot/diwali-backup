"use client"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"

interface SpinWheelProps {
  onWin: (brand: string) => void
}

const prizes = [
  { id: 1, name: "Amazon", color: "#FF9900", logo: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" },
  { id: 2, name: "Zomato", color: "#EF4F5F", logo: "https://upload.wikimedia.org/wikipedia/en/c/c8/Zomato_logo.png" },
  { id: 3, name: "Swiggy", color: "#FF6B35", logo: "https://upload.wikimedia.org/wikipedia/en/1/12/Swiggy_logo.svg" },
  { id: 4, name: "Flipkart", color: "#1F4788", logo: "https://upload.wikimedia.org/wikipedia/en/0/0c/Flipkart_logo.svg" },
  { id: 5, name: "Get ₹10 UPI", color: "#FFD700", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/1200px-UPI-Logo-vector.svg.png" },
]

const playSpinningSound = () => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
  const oscillator = audioContext.createOscillator()
  const gainNode = audioContext.createGain()
  oscillator.connect(gainNode)
  gainNode.connect(audioContext.destination)
  oscillator.frequency.setValueAtTime(400, audioContext.currentTime)
  oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.1)
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)
  oscillator.start(audioContext.currentTime)
  oscillator.stop(audioContext.currentTime + 0.1)
}

interface Segment {
  prize: typeof prizes[number]
  pathData: string
  textX: number
  textY: number
  logoX: number
  logoY: number
  midAngle: number
}

export default function SpinWheel({ onWin }: SpinWheelProps) {
  const [isSpinning, setIsSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [segments, setSegments] = useState<Segment[]>([])
  const [selectedPrize, setSelectedPrize] = useState<string | null>(null)
  const wheelRef = useRef<HTMLDivElement>(null)

  const segmentAngle = 360 / prizes.length

  useEffect(() => {
    const generated: Segment[] = prizes.map((prize, index) => {
      const startAngle = index * segmentAngle
      const endAngle = (index + 1) * segmentAngle
      const startRad = (startAngle * Math.PI) / 180
      const endRad = (endAngle * Math.PI) / 180

      const x1 = 200 + 180 * Math.cos(startRad)
      const y1 = 200 + 180 * Math.sin(startRad)
      const x2 = 200 + 180 * Math.cos(endRad)
      const y2 = 200 + 180 * Math.sin(endRad)
      const largeArc = segmentAngle > 180 ? 1 : 0
      const pathData = `M200 200 L${x1} ${y1} A180 180 0 ${largeArc} 1 ${x2} ${y2} Z`

      const midAngle = startAngle + segmentAngle / 2
      const midRad = (midAngle * Math.PI) / 180
      const textX = 200 + 110 * Math.cos(midRad)
      const textY = 200 + 110 * Math.sin(midRad)
      const logoX = 200 + 145 * Math.cos(midRad)
      const logoY = 200 + 145 * Math.sin(midRad)

      return { prize, pathData, textX, textY, logoX, logoY, midAngle }
    })
    setSegments(generated)
  }, [])

  const handleSpin = () => {
    if (isSpinning) return
    setIsSpinning(true)
    playSpinningSound()

    // Random prize select
    const randomIndex = Math.floor(Math.random() * prizes.length)
    const prize = prizes[randomIndex]
    setSelectedPrize(prize.name)

    // Spin calculation
    const stopAngle = 360 - randomIndex * segmentAngle - segmentAngle / 2
    const totalRotation = 360 * 5 + stopAngle

    setRotation(totalRotation)

    setTimeout(() => {
      setIsSpinning(false)
      onWin(prize.name)
    }, 4500)
  }

  return (
    <div className="flex flex-col items-center justify-center gap-8">
      <div className="relative w-full max-w-2xl aspect-square" ref={wheelRef}>
        {/* Pointer */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-20">
          <div
            className="w-0 h-0 border-l-12 border-r-12 border-t-20 border-l-transparent border-r-transparent border-t-yellow-300 drop-shadow-lg animate-pulse"
            style={{ borderLeftWidth: "20px", borderRightWidth: "20px", borderTopWidth: "28px" }}
          />
        </div>

        {/* Wheel */}
        <div
          className="w-full h-full relative transition-transform"
          style={{
            transform: `rotate(${rotation}deg)`,
            transitionDuration: isSpinning ? "4.5s" : "0s",
            transitionTimingFunction: "cubic-bezier(0.33, 1, 0.68, 1)",
          }}
        >
          <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-2xl">
            {segments.map((seg) => (
              <g key={seg.prize.id}>
                <path d={seg.pathData} fill={seg.prize.color} stroke="white" strokeWidth="6" opacity="0.95" />
                <text
                  x={seg.textX}
                  y={seg.textY}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="white"
                  fontSize="16"
                  fontWeight="700"
                  transform={`rotate(${seg.midAngle + 90} ${seg.textX} ${seg.textY})`}
                  style={{ textShadow: "0 2px 5px rgba(0,0,0,0.6)", fontFamily: "Poppins, sans-serif" }}
                >
                  {seg.prize.name}
                </text>
              </g>
            ))}
            <defs>
              <radialGradient id="centerGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFED4E" />
                <stop offset="100%" stopColor="#FFD700" />
              </radialGradient>
            </defs>
            <circle cx="200" cy="200" r="60" fill="url(#centerGradient)" stroke="white" strokeWidth="6" />
          </svg>

          {/* Logos */}
          {segments.map((seg) => (
            <Image
              key={seg.prize.id}
              src={seg.prize.logo}
              alt={seg.prize.name}
              width={48}
              height={48}
              className="absolute pointer-events-none"
              style={{
                left: `${seg.logoX - 24}px`,
                top: `${seg.logoY - 24}px`,
                filter: "drop-shadow(0 2px 5px rgba(0,0,0,0.5))",
              }}
            />
          ))}
        </div>

        {/* Outer Glow */}
        <div
          className="absolute inset-0 rounded-full bg-gradient-to-br from-white/10 to-transparent border-4 border-white/30 pointer-events-none"
          style={{ boxShadow: "0 0 30px rgba(255, 215, 0, 0.3), inset 0 0 20px rgba(255, 255, 255, 0.1)" }}
        />
      </div>

      <button
        onClick={handleSpin}
        disabled={isSpinning}
        className={`px-10 py-5 font-bold text-xl rounded-full text-white transition-all duration-300 transform active:scale-95 drop-shadow-md ${
          isSpinning
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-gradient-to-r from-yellow-400 to-orange-500 hover:scale-110 hover:shadow-yellow-400/50"
        }`}
        style={{ fontFamily: "Poppins, sans-serif" }}
      >
        {isSpinning ? "Spinning..." : "SPIN THE WHEEL"}
      </button>
    </div>
  )
}
