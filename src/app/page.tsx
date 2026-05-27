"use client";

import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-linear-to-br from-black via-slate-900 to-black text-white flex flex-col items-center justify-center px-6">
      
      {/* Primary Landing Title / Application Branding Header */}
      <h1 className="text-5xl font-bold text-center leading-tight tracking-tight">
        Voice Task Manager 🎙
      </h1>

      {/* Main product subtitle detailing value proposition */}
      <p className="text-gray-400 text-center mt-4 max-w-xl text-sm md:text-base">
        Manage your tasks completely using your voice. No typing. No buttons.
        Just speak — and let the assistant handle everything.
      </p>

      {/* Call to Action Container linking seamlessly into the auth flow */}
      <div className="mt-10 flex gap-4">
        {/* Primary signup shortcut */}
        <button
          onClick={() => router.push("/login")}
          className="px-6 py-3 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition active:scale-95 transform"
        >
          Get Started
        </button>

        {/* Secondary login path shortcut */}
        <button
          onClick={() => router.push("/login")}
          className="px-6 py-3 border border-white/30 rounded-full hover:bg-white/10 transition active:scale-95 transform"
        >
          Login
        </button>
      </div>

      {/* Engineering technical stack footnote highlight */}
      <div className="mt-16 text-xs text-gray-500 text-center font-mono">
        Built for real-time voice interaction • STT • TTS • AI workflows
      </div>

    </div>
  );
}