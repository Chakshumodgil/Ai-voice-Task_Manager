"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  // Check auth using standard unified key
  useEffect(() => {
    // If a valid user session already exists in localStorage, bypass login and go straight to the dashboard
    const user = localStorage.getItem("voice_user");
    if (user) {
      router.replace("/dashboard");
    }
  }, [router]);

  const handleLogin = () => {
    // Prevent empty or whitespace-only submissions
    if (!email.trim()) return;

    // Save as a structural object string matching dashboard requirements
    const userPayload = { email: email.trim(), id: "user_v1" };
    localStorage.setItem("voice_user", JSON.stringify(userPayload));
    
    // Redirect cleanly to the main workspace once state is stored
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-br from-black via-slate-900 to-slate-800 px-4">
      
      {/* Back navigation button to return to public landing view */}
      <button
        onClick={() => router.push("/")}
        className="mb-6 px-5 py-2 rounded-full border border-white/20 text-white hover:bg-white/10 transition text-sm font-mono"
      >
        ← Home
      </button>

      {/* Main Glassmorphism Authentication Form Card */}
      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl text-white">
        
        <h1 className="text-3xl font-bold text-center mb-2 tracking-tight">
          Welcome 👋
        </h1>

        <p className="text-center text-slate-300 text-sm mb-2">
          Voice-Controlled Task Manager App
        </p>

        <p className="text-center text-xs text-slate-400 mb-8">
          Speak naturally. Create, update, and manage tasks using your voice.
        </p>

        {/* Controlled Input field for capture loop */}
        <input
          type="email"
          placeholder="Enter your email"
          className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-5 text-sm"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => { if(e.key === 'Enter') handleLogin(); }} // Ergonomic key listener for submission
        />

        {/* Primary Action Button to initialize workspace state */}
        <button
          onClick={handleLogin}
          className="w-full py-3 rounded-xl bg-white text-black font-semibold hover:bg-gray-200 transition transform active:scale-[0.98]"
        >
          Start Voice Assistant
        </button>

        <p className="text-xs text-center text-slate-500 mt-6 font-mono">
          No password required. Enter any email to continue.
        </p>
      </div>
    </div>
  );
}