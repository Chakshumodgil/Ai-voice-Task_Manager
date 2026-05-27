"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  getTasks, 
  createTask, 
  updateTask, 
  deleteTask, 
  clearAllTasks, 
  Task 
} from "@/lib/tasks/taskManager";
import { startListening, stopListening, speak, stopSpeaking } from "@/lib/voice/speech";

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

export default function DashboardPage() {
  const router = useRouter();
  
  // Local state managers for user authentication, data synchronization, and system feedback loops
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [statusMessage, setStatusMessage] = useState("Standby. Click mic to speak.");

  // Authentication gatekeeper: verification check to ensure user credentials exist locally before mounting view
  useEffect(() => {
    const savedUser = localStorage.getItem("voice_user");
    if (!savedUser) {
      router.push("/login");
      return;
    }
    setUserEmail(JSON.parse(savedUser).email);
    setTasks(getTasks()); // Populate core view container with existing persistent items
  }, [router]);

  // Synchronizes UI view layout with data tier operations
  const refreshTasks = () => {
    setTasks(getTasks());
  };

  // Coordinates network communication loops, data parsing extraction, and UI feedback
  const processVoiceCommand = async (transcript: string) => {
    setStatusMessage("Thinking...");
    const updatedHistory = [...conversation, { role: "user" as const, text: transcript }];
    setConversation(updatedHistory);

    try {
      // Dispatch contextual conversation history data directly to server api
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: transcript,
          history: updatedHistory,
          currentTasks: getTasks(),
        }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      // Extract array instructions and systematically match operations to storage methods
      if (data.operations && Array.isArray(data.operations)) {
        for (const op of data.operations) {
          if (op.action === "create") {
            createTask(op.title, op.time, op.date || "today");
          } else if (op.action === "update" && op.id) {
            updateTask(op.id, { 
              title: op.title, 
              time: op.time,
              date: op.date 
            });
          } else if (op.action === "delete" && op.id) {
            deleteTask(op.id);
          }
        }
        refreshTasks(); // Push structural layout changes to view grid
      }

      // Read extracted text strings using Text-To-Speech pipeline
      if (data.reply) {
        setConversation((prev) => [...prev, { role: "model", text: data.reply }]);
        setIsSpeaking(true);
        setStatusMessage("Speaking...");
        speak(data.reply, () => {
          setIsSpeaking(false);
          setStatusMessage("Listening ended. Click mic to speak again.");
        });
      }
    } catch (error) {
      console.error(error);
      setStatusMessage("Failed processing voice request.");
      speak("Sorry, I encountered an issue updating your tasks.");
    }
  };

  // Manages transitions between listening loops, audio cancellation events, and speaking states
  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
      setIsListening(false);
      setInterimText("");
      setStatusMessage("Standby.");
      return;
    }

    // Interruption Rule Check: Stop audio output instantly if user speaks during assistant playback
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    }

    setIsListening(true);
    setStatusMessage("Listening to you...");

    // Mount speech framework loop parameters
    startListening({
      onInterim: (text) => setInterimText(text), // Updates real-time visual script previews
      onFinal: (finalText) => {
        setIsListening(false);
        setInterimText("");
        if (finalText.trim().length > 0) {
          processVoiceCommand(finalText); // Send clean text to system processors
        }
      },
      onError: (err) => {
        console.error(err);
        setIsListening(false);
        setInterimText("");
        setStatusMessage("Audio capturing failed.");
      },
      onEnd: () => setIsListening(false)
    });
  };

  // Flushes core list data cleanly with corresponding speech confirmation alerts
  const handleClearAll = () => {
    if (confirm("Are you sure you want to purge all active tasks?")) {
      clearAllTasks();
      refreshTasks();
      stopSpeaking();
      speak("I have cleared all tasks from your agenda.");
    }
  };

  if (!userEmail) return null;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 flex flex-col lg:flex-row gap-6">
      {/* Voice Assistant Interaction Side Panel */}
      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-2xl">
        <div>
          <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-slate-400 font-mono">
                Session: <strong className="text-slate-200">{userEmail}</strong>
              </span>
            </div>
            <button 
              onClick={() => { localStorage.removeItem("voice_user"); router.push("/login"); }} 
              className="text-xs text-slate-400 hover:text-rose-400"
            >
              Disconnect
            </button>
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-1">Voice Control Workspace</h1>
          <p className="text-slate-400 text-sm">Manage your daily pipeline entirely through voice commands.</p>
        </div>

        {/* Dynamic State Microphone Interactive Interface Terminal */}
        <div className="my-10 flex flex-col items-center justify-center space-y-4">
          <button 
            onClick={handleMicToggle}
            className={`h-24 w-24 rounded-full flex items-center justify-center transition-all ${
              isListening ? "bg-rose-600 animate-pulse" : isSpeaking ? "bg-amber-500" : "bg-indigo-600 hover:bg-indigo-500"
            }`}
          >
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {isListening ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H10a1 1 0 01-1-1v-4z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 013-3h0a3 3 0 013 3v1a3 3 0 01-3 3z" />
              )}
            </svg>
          </button>
          <div className="text-center">
            <p className="text-xs text-slate-500 font-mono">[{statusMessage}]</p>
          </div>
        </div>

        {/* Scrolling Conversation Log Screen Frame Container */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 h-40 overflow-y-auto font-mono text-xs space-y-2">
          {conversation.map((msg, idx) => (
            <div key={idx} className={msg.role === "user" ? "text-indigo-400" : "text-emerald-400"}>
              <span>[{msg.role === "user" ? "You" : "Agent"}]:</span> {msg.text}
            </div>
          ))}
          {interimText && <div className="text-rose-400 italic"><span>[Listening]:</span> {interimText}...</div>}
        </div>
      </div>

      {/* Task Agenda Grid Workspace Sidebar Section Component */}
      <div className="w-full lg:w-100 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col shadow-2xl">
        <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Your Agenda</span>
            <span className="text-xs font-mono px-2 py-0.5 bg-slate-800 rounded text-slate-400 border border-slate-700/60">{tasks.length} items</span>
          </h2>
          {tasks.length > 0 && (
            <button 
              onClick={handleClearAll} 
              className="text-xs bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 px-2 py-1 rounded font-mono"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Mapped Agenda Workflow Item Display Frame Container */}
        <div className="flex-1 overflow-y-auto space-y-3 max-h-125">
          {tasks.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-500 text-xs text-center p-6">
              <p>Agenda Empty</p>
            </div>
          ) : (
            // Always showcase newest structural modifications at top of list
            [...tasks].sort((a, b) => b.createdAt - a.createdAt).map((task) => (
              <div key={task.id} className="p-4 bg-slate-950/40 border border-slate-800 rounded-xl">
                <p className="font-medium text-slate-200 text-sm">{task.title}</p>
                <p className="text-xs font-mono text-indigo-400 mt-1">{task.time} ({task.date})</p>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}