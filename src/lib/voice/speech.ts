declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

let recognition: any = null;
let silenceTimer: NodeJS.Timeout | null = null;
let completeTranscript = ""; // Accumulates speech text safely over continuous capture

// ---------- STOP CURRENT SPEECH ----------
// Forcibly cuts off any current text-to-speech audio streams across the window context
export const stopSpeaking = () => {
  if (typeof window === "undefined") return;
  window.speechSynthesis.cancel();
};

// ---------- SPEECH TO TEXT ----------
interface ListeningCallbacks {
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
}

// Configures and mounts browser native microphone input captures
export const startListening = ({ onInterim, onFinal, onError, onEnd }: ListeningCallbacks) => {
  if (typeof window === "undefined") return;

  // Instantly cut off assistant audio output if user interrupts to talk
  stopSpeaking();

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    if (onError) onError("Speech Recognition not supported in this browser");
    return;
  }

  // Prevent duplicate, leaking instances and clear active silencer timers
  if (silenceTimer) {
    clearTimeout(silenceTimer);
    silenceTimer = null;
  }

  if (recognition) {
    recognition.onend = null; 
    recognition.onresult = null;
    recognition.onerror = null;
    try {
      recognition.stop();
    } catch (e) {
      console.warn("Recognition already stopped:", e);
    }
    recognition = null;
  }

  completeTranscript = ""; // Reset accumulator strings for this interaction block

  recognition = new SpeechRecognition();
  
  // FIX 1: Turn on continuous listening so the browser doesn't close your mic when you pause
  recognition.continuous = true; 
  recognition.interimResults = true;
  recognition.lang = "en-US";

  // Real-time audio stream pipeline data parsing chunk event handler
  recognition.onresult = (event: any) => {
    let interimTranscript = "";
    
    // Reset our silence countdown timer every single time you speak a word
    if (silenceTimer) {
      clearTimeout(silenceTimer);
    }

    // Iterate through available audio results to separate completed segments from changing sounds
    for (let i = event.resultIndex; i < event.results.length; ++i) {
      const textChunk = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        completeTranscript += " " + textChunk;
      } else {
        interimTranscript += textChunk;
      }
    }

    // Display what you're saying in real time on the dashboard UI
    const displayText = (completeTranscript + " " + interimTranscript).trim();
    if (displayText) {
      onInterim(displayText);
    }

    // FIX 2: Clear and start a 2.0-second silence fallback timer.
    // The browser will now wait for you to completely stop talking for 2 full seconds before processing.
    silenceTimer = setTimeout(() => {
      const finalCleanText = (completeTranscript + " " + interimTranscript).trim();
      if (finalCleanText.length > 0) {
        console.log("⏱️ Silence Guard triggered. Sending final statement:", finalCleanText);
        
        // Lock in recognition listeners to prevent loops, then stop capturing
        if (recognition) {
          recognition.onend = null; 
          try {
            recognition.stop();
          } catch (e) {}
          recognition = null;
        }
        
        onFinal(finalCleanText);
      }
    }, 2000); // 2000ms = 2.0 seconds window. Adjust lower (e.g. 1500) if you want it faster.
  };

  recognition.onerror = (event: any) => {
    // Ignore harmless 'aborted' warnings triggered by deliberate mic toggle events
    if (event.error === "aborted") return;
    
    console.warn("Speech recognition error:", event.error);
    if (silenceTimer) clearTimeout(silenceTimer);
    if (onError) onError(event.error);
    recognition = null;
  };

  recognition.onend = () => {
    if (silenceTimer) clearTimeout(silenceTimer);
    recognition = null;
    if (onEnd) onEnd();
  };

  try {
    recognition.start();
  } catch (err) {
    console.error("Failed to start voice capture:", err);
  }
};

// ---------- STOP LISTENING ----------
// Disables the device hardware recording input streams cleanly
export const stopListening = () => {
  if (silenceTimer) {
    clearTimeout(silenceTimer);
    silenceTimer = null;
  }
  if (recognition) {
    try {
      recognition.stop();
    } catch (e) {}
    recognition = null;
  }
};

// ---------- TEXT TO SPEECH ----------
// Synthesizes raw response text into spoken vocal waves
export const speak = (text: string, onBoundaryEnd?: () => void) => {
  if (typeof window === "undefined") return;

  stopSpeaking(); // Flush active vocal traces out of queue streams

  // Strip Markdown characters out to prevent vocal synthesis reading symbols like asterisks
  const cleanText = text.replace(/[*#`_-]/g, "");
  const utterance = new SpeechSynthesisUtterance(cleanText);

  // Configure native vocal tone constraints
  utterance.lang = "en-US";
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  // Mount completion callback listeners
  if (onBoundaryEnd) {
    utterance.onend = () => onBoundaryEnd();
    utterance.onerror = () => onBoundaryEnd();
  }

  window.speechSynthesis.speak(utterance);
};