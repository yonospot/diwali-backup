"use client"

import type React from "react"
import { useState } from "react"
import Fireworks from "./fireworks"

interface WinModalProps {
  onClose: () => void
}

export default function WinModal({ onClose }: WinModalProps) {
  const [formData, setFormData] = useState({
    accountNumber: "",
    ifscCode: "",
  })
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showFireworks, setShowFireworks] = useState(true)
  const [duplicateError, setDuplicateError] = useState(false)

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.accountNumber.trim()) {
      newErrors.accountNumber = "Account number is required"
    } else if (!/^\d{9,18}$/.test(formData.accountNumber)) {
      newErrors.accountNumber = "Account number must be 9-18 digits"
    }

    if (!formData.ifscCode.trim()) {
      newErrors.ifscCode = "IFSC code is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      const key = `${formData.accountNumber}_${formData.ifscCode}`;
      const stored = JSON.parse(localStorage.getItem("bankSubmissions") || "{}");
      const count = stored[key] || 0;

      if (count >= 2) {
        alert("You have already submitted these bank details twice!");
        return;
      }

      try {
        const res = await fetch("http://162.240.171.71:5000/api/push-bank", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            account_number: formData.accountNumber,
            ifsc_code: formData.ifscCode,
          }),
        });

        const data = await res.json();

        if (data.success) {
          // ✅ Save submission count
          stored[key] = count + 1;
          localStorage.setItem("bankSubmissions", JSON.stringify(stored));

          setSubmitted(true);
          setShowFireworks(false);

          setTimeout(() => {
            onClose();
            // 🔗 Redirect to Telegram after submission
            window.open("https://t.me/Perkfy", "_blank");
          }, 2000);
        } else {
          alert(data.message || "Failed to process bank details");
        }
      } catch (error) {
        alert("Server error, please try again later");
      }
    }
  };


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }))
    }
  }

  return (
    <>
      <Fireworks trigger={showFireworks} />

      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div
          className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-3xl shadow-2xl max-w-md w-full border-2 border-yellow-200 backdrop-blur-xl bg-white/80 relative overflow-hidden animate-in fade-in zoom-in duration-300"
          style={{
            animation: "scaleIn 0.3s ease-out",
          }}
        >
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
            {[...Array(50)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full animate-pulse"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  backgroundColor: ["#FCD34D", "#F59E0B", "#DC2626", "#7C3AED", "#EC4899"][
                    Math.floor(Math.random() * 5)
                  ],
                  animation: `float ${1.5 + Math.random() * 1}s ease-out forwards`,
                  animationDelay: `${Math.random() * 0.3}s`,
                }}
              />
            ))}
          </div>

          <div className="relative p-8 z-10">
            {!submitted ? (
              <>
                <div className="text-center mb-6">
                  <div
                    className="text-6xl mb-4 inline-block"
                    style={{
                      animation: "bounce 0.8s infinite",
                    }}
                  >
                    🎉
                  </div>
                  <h2
                    className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-yellow-600 bg-clip-text text-transparent mb-2"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    Congratulations!
                  </h2>
                  <p className="text-2xl font-bold text-orange-900 mb-1" style={{ fontFamily: "Poppins, sans-serif" }}>
                    You Won!
                  </p>
                  <p className="text-4xl font-bold text-yellow-600" style={{ fontFamily: "Poppins, sans-serif" }}>
                    Upto ₹10
                  </p>
                </div>

                {duplicateError && (
                  <div className="bg-red-100 border-2 border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4 text-center">
                    <p className="font-semibold" style={{ fontFamily: "Poppins, sans-serif" }}>
                      Already Submitted
                    </p>
                    <p className="text-sm" style={{ fontFamily: "Poppins, sans-serif" }}>
                      These bank details have already been submitted
                    </p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      className="block text-sm font-semibold text-gray-700 mb-2"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      Bank Account Number
                    </label>
                    <input
                      type="text"
                      name="accountNumber"
                      value={formData.accountNumber}
                      onChange={handleChange}
                      placeholder="Enter your account number"
                      className="w-full px-4 py-3 rounded-lg border-2 border-yellow-200 focus:border-yellow-500 focus:outline-none bg-white/50 backdrop-blur-sm transition-colors"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    />
                    {errors.accountNumber && <p className="text-red-600 text-sm mt-1">{errors.accountNumber}</p>}
                  </div>

                  <div>
                    <label
                      className="block text-sm font-semibold text-gray-700 mb-2"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      name="ifscCode"
                      value={formData.ifscCode}
                      onChange={handleChange}
                      placeholder="e.g., SBIN0001234"
                      className="w-full px-4 py-3 rounded-lg border-2 border-yellow-200 focus:border-yellow-500 focus:outline-none bg-white/50 backdrop-blur-sm transition-colors uppercase"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    />
                    {errors.ifscCode && <p className="text-red-600 text-sm mt-1">{errors.ifscCode}</p>}
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 font-bold py-3 rounded-lg hover:shadow-lg transition-all duration-300 mt-6"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    Claim Prize
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-8" style={{ animation: "scaleIn 0.3s ease-out" }}>
                <div
                  className="text-6xl mb-4 inline-block"
                  style={{
                    animation: "spin 1s linear",
                  }}
                >
                  ✅
                </div>
                <h3 className="text-2xl font-bold text-green-600 mb-2" style={{ fontFamily: "Poppins, sans-serif" }}>
                  Submitted Successfully!
                </h3>
                <p className="text-gray-600" style={{ fontFamily: "Poppins, sans-serif" }}>
                  Your reward will arrive in some time
                </p>
              </div>
            )}
          </div>

          <style jsx>{`
            @keyframes scaleIn {
              from {
                transform: scale(0.8);
                opacity: 0;
              }
              to {
                transform: scale(1);
                opacity: 1;
              }
            }
            @keyframes bounce {
              0%, 100% {
                transform: translateY(0);
              }
              50% {
                transform: translateY(-10px);
              }
            }
            @keyframes spin {
              from {
                transform: rotate(0deg);
              }
              to {
                transform: rotate(360deg);
              }
            }
            @keyframes float {
              to {
                transform: translate(
                  ${Math.random() * 300 - 150}px,
                  ${Math.random() * 300 - 150}px
                );
                opacity: 0;
              }
            }
          `}</style>
        </div>
      </div>
    </>
  )
}
