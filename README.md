# 🎙️ Voice-Controlled Agenda Workspace

A real-time, hands-free task management dashboard using Next.js and Google Gemini 2.5 Flash.

##  Demonstration
[ Watch the Live Video Demo Here](https://drive.google.com/file/d/1TxDbqxq7AbF6R9oDBrKmh6VI8fAFpr9Y/view?usp=sharing)

##  Key Features
* **Interruption Handling:** Real-time audio cancellation for natural conversational flow.
* **Batch Processing:** Handles multi-task requests in a single, efficient command.
* **Safety Gates:** Requires vocal confirmation for all destructive (deletion) actions.
* **Resilient Failure Handling:** Gracefully manages network errors and out-of-bounds requests with conversational recovery.

##  Tech Stack
* **Framework:** Next.js (App Router)
* **AI Core:** Google Gemini 2.5 Flash (via `@google/genai`)
* **Voice:** Native Web Speech API (STT & TTS)
* **Styling:** Tailwind CSS

## Quick Setup
1. **Clone the repo:** `git clone https://github.com/Chakshumodgil/Ai-voice-Task_Manager.git`
2. **Install:** `npm install`
3. **Configure:** Create a `.env.local` file and add:
   `GEMINI_API_KEY=your_actual_key_here`
4. **Run:** `npm run dev`

---
*Note: This app is optimized for the Gemini API Free Tier (15 RPM / 20 requests/day per testing environment). Errors are handled conversationally to prevent interface crashes.*