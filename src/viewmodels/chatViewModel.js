// src/viewmodels/chatViewModel.js
import { useState, useEffect, useRef } from "react";

export function useChatViewModel() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [preferredVoice, setPreferredVoice] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [activeTab, setActiveTab] = useState("chat");

  // Track whether global auto-voice is enabled
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const voiceEnabledRef = useRef(true);
  const updateVoiceEnabled = (enabled) => {
    setIsVoiceEnabled(enabled);
    voiceEnabledRef.current = enabled;
  };

  // Onboarding state
  const [onboardingStep, setOnboardingStep] = useState("complete");
  const [onboardingData, setOnboardingData] = useState({ name: "", email: "", phone: "" });
  const [userName, setUserName] = useState("");

  const [emotion, setEmotion] = useState("neutral");
  const [suggestedQuestions, setSuggestedQuestions] = useState([]);

  const messagesEndRef = useRef(null);

  // Fetch initial welcome message and suggestions from backend
  useEffect(() => {
    // Check locally saved user for returning experience
    let savedName = "";
    const savedUser = localStorage.getItem("veda_user");
    let initialStep = "name";
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        if (user.name) {
          savedName = user.name;
          setUserName(user.name);
          initialStep = "complete";
        }
      } catch (e) { }
    }
    setOnboardingStep(initialStep);

    const initChat = async () => {
      try {
        const API_URL = process.env.REACT_APP_API_URL;

        const response = await fetch(`${API_URL}/init`);
        const data = await response.json();

        let welcomeText = "";
        if (initialStep === "complete") {
          welcomeText = `Hi ${savedName}, welcome! I'm Veda, your Tekisho assistant. How can I help you today?`;
          setSuggestedQuestions(data.suggestions || []);
        } else {
          welcomeText = "Welcome to Tekisho. I'm Veda, your AI assistant. Before we begin, please provide your **Full Name**.";
          setSuggestedQuestions([]);
          setShowSuggestions(false);
        }

        setMessages([
          {
            id: "welcome",
            type: "assistant",
            content: welcomeText,
          },
        ]);

      } catch (error) {
        console.error("Init error:", error);
        // Fallback
        setMessages([
          {
            id: "welcome",
            type: "assistant",
            content: initialStep === "complete" ? `Hi ${savedName}, welcome! I'm Veda, your Tekisho assistant. How can I help you today?` : "Welcome to Tekisho. I'm Veda, your AI assistant. Before we begin, please provide your **Full Name**.",
          },
        ]);
        if (initialStep === "complete") {
          setSuggestedQuestions([
            "What services do you offer?",
            "Tell me about AI products",
            "How can I contact support?",
          ]);
        } else {
          setSuggestedQuestions([]);
          setShowSuggestions(false);
        }
      }
    };
    initChat();
  }, []);

  // Keep browser voices warm — prefer soothing female voices
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const pickPreferred = () => {
        const voices = window.speechSynthesis.getVoices() || [];

        // Priority list of known high-quality female voices across platforms
        const femaleVoiceNames = [
          // macOS / iOS
          "Samantha",
          "Victoria",
          "Karen",
          "Moira",
          "Tessa",
          "Veena",
          // Windows
          "Microsoft Zira Desktop - English (United States)",
          "Microsoft Zira - English (United States)",
          "Zira",
          "Microsoft Eva Mobile - English (United States)",
          "Microsoft Eva",
          // Google Chrome / Android
          "Google UK English Female",
          "Google US English Female",
          "Google Australian English Female",
        ];

        // 1. Try exact name match from priority list
        let found = voices.find((v) => femaleVoiceNames.includes(v.name));

        // 2. Try partial name match for "female" keyword
        if (!found)
          found = voices.find((v) => /female/i.test(v.name));

        // 3. Try known female voice keywords in name
        if (!found)
          found = voices.find((v) =>
            /samantha|victoria|karen|zira|eva|moira|tessa|veena|emma|joanna|kendra|kimberly|salli|ivy|aria/i.test(v.name)
          );

        // 4. Last resort: any English voice (browser default)
        if (!found)
          found = voices.find((v) => /en[-_](US|GB|AU)/i.test(v.lang));

        if (found) setPreferredVoice(found);
      };
      window.speechSynthesis.onvoiceschanged = pickPreferred;
      pickPreferred();
    }
  }, []);

  // Auto scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Stop any speaking on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Track whether speech was intentionally cancelled (to prevent onend resetting state)
  const speechCancelledRef = useRef(false);

  const handleOnboardingStep = async (inputStr) => {
    setIsTyping(false);
    let nextStep = onboardingStep;
    let newOnboardingData = { ...onboardingData };
    let reply = "";

    const addBotMessage = (text) => {
      const botMsgId = Date.now() + 1;
      setMessages(prev => [...prev, { id: botMsgId, type: "assistant", content: text }]);
      // Speech
      if (voiceEnabledRef.current && typeof window !== "undefined" && window.speechSynthesis) {
        speechCancelledRef.current = false;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(stripEmojis(text));
        utterance.lang = "en-US";
        if (preferredVoice) utterance.voice = preferredVoice;
        utterance.onend = () => {
          if (!speechCancelledRef.current) { setIsSpeaking(false); setSpeakingMsgId(null); }
        };
        utterance.onerror = () => {
          if (!speechCancelledRef.current) { setIsSpeaking(false); setSpeakingMsgId(null); }
        };
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
        setSpeakingMsgId(botMsgId);
      }
    };

    if (onboardingStep === "name") {
      const lowerInput = inputStr.trim().toLowerCase();

      // Extensive blacklist of non-name inputs frequently entered by mistake
      const invalidWords = new Set([
        "hi", "hello", "hey", "hola", "greetings", "yo", "sup", "howdy", "hai",
        "good", "morning", "afternoon", "evening", "night",
        "hlo", "helo", "hii", "hiii", "heyy", "heya", "hy", "wassup", "gm", "gn",
        "my", "name", "is", "i", "am", "here",
        "yes", "no", "ok", "okay", "sure", "thanks", "thank",
        "what", "where", "when", "who", "why", "how", "test", "user",
        "welcome", "dear", "sir", "madam", "bro", "dude", "mate", "mrng"
      ]);

      const words = lowerInput.split(/\s+/);
      const isConversational = words.length > 4 || words.some(w => invalidWords.has(w));
      const hasNumbersOrSpecial = /[^a-zA-Z\s\-\.']/.test(inputStr);

      if (/\S+@\S+\.\S+/.test(inputStr) || /^[\d\s+\-()]{7,}$/.test(inputStr)) {
        reply = "That doesn't look like a name. Please just enter your **Full Name**.";
      } else if (isConversational || hasNumbersOrSpecial || inputStr.trim().length < 2) {
        reply = "I need your name to continue! Please enter *only* your **Full Name** (e.g., John Doe).";
      } else {
        newOnboardingData.name = inputStr.trim();
        nextStep = "email";
        reply = `Thanks, ${newOnboardingData.name}! Now, please provide your **Email Address**.`;
      }
    }
    else if (onboardingStep === "email") {
      if (!/\S+@\S+\.\S+/.test(inputStr)) {
        reply = "That looks like an invalid email address. Please check your email and re-enter it.";
      } else {
        newOnboardingData.email = inputStr.trim();
        nextStep = "phone";
        reply = "Great! Finally, please provide your **Phone Number**.";
      }
    }
    else if (onboardingStep === "phone") {
      if (!/^[\d\s+\-()]{7,20}$/.test(inputStr)) {
        reply = "That looks like an invalid phone number. Please check your phone number and re-enter it.";
      } else {
        newOnboardingData.phone = inputStr.trim();
        nextStep = "complete";
        reply = `Awesome! You're all set, ${newOnboardingData.name}. How can I help you today?`;
      }
    }

    setOnboardingData(newOnboardingData);
    setOnboardingStep(nextStep);
    addBotMessage(reply);

    if (nextStep === "complete" && onboardingStep !== "complete") {
      localStorage.setItem("veda_user", JSON.stringify(newOnboardingData));
      setUserName(newOnboardingData.name);

      try {
        const API_URL = process.env.REACT_APP_API_URL;
        const response = await fetch(`${API_URL}/init`);
        const data = await response.json();
        if (data.suggestions) {
          setSuggestedQuestions(data.suggestions);
          setShowSuggestions(true);
        }

        await fetch(`${API_URL}/onboard`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newOnboardingData),
        });
      } catch (error) {
        console.error("Failed to save onboarding details to server:", error);
      }
    }
  };

  // --- ACTIONS ---

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      speechCancelledRef.current = true;
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setSpeakingMsgId(null);
    }
  };

  const toggleGlobalVoice = () => {
    if (isSpeaking) {
      stopSpeech();
      // Manual stop via global button also mutes future auto-play
      updateVoiceEnabled(false);
    } else {
      // Re-enable/toggle global voice
      updateVoiceEnabled(!isVoiceEnabled);
    }
  };

  const handleSend = async (customQuestion = null) => {
    const messageToSend = customQuestion || input;
    if (!messageToSend.trim()) return;

    // Stop any ongoing speech before sending new message
    stopSpeech();

    // 1. Add User Message
    const userMessage = {
      id: Date.now(),
      type: "user",
      content: messageToSend,
    };
    setMessages((prev) => [...prev, userMessage]);

    // 2. Clear state
    setInput("");
    setIsTyping(true);
    setShowSuggestions(false);

    // Onboarding Interception
    if (onboardingStep !== "complete") {
      setTimeout(() => {
        handleOnboardingStep(messageToSend);
      }, 500);
      return;
    }

    // 3. Create Placeholder for AI
    const botMessageId = Date.now() + 1;
    const initialBotMessage = {
      id: botMessageId,
      type: "assistant",
      content: "", // will stream in
      followUps: [],
      citations: [],
    };
    setMessages((prev) => [...prev, initialBotMessage]);

    try {
      // 4. Start Stream
      const API_URL = process.env.REACT_APP_API_URL;

      // Use streaming endpoint for real-time responses
      const response = await fetch(`${API_URL}/ask-stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: messageToSend }),
      });

      if (!response.ok) throw new Error("Stream request failed");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = "";
      let followUps = [];
      let citations = [];
      let buffer = "";

      const updateMessage = (content, extras = {}) => {
        // Use flushSync pattern via setTimeout to force immediate render
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMessageId ? { ...m, content, ...extras } : m,
          ),
        );
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || ""; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.content) {
                fullResponse += data.content;
                updateMessage(fullResponse);
              }

              if (data.followUps) {
                followUps = data.followUps;
              }

              if (data.citations) {
                citations = data.citations;
              }

              if (data.done) {
                updateMessage(fullResponse, { followUps, citations });
              }

              if (data.error) {
                throw new Error(data.error);
              }
            } catch (e) {
              // Skip invalid JSON lines (not JSON parse errors for SSE)
              if (!(e instanceof SyntaxError)) throw e;
            }
          }
        }
      }

      // Speak the result after streaming completes
      if (
        voiceEnabledRef.current &&
        fullResponse &&
        typeof window !== "undefined" &&
        "speechSynthesis" in window
      ) {
        speechCancelledRef.current = false;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(stripEmojis(fullResponse));
        utterance.lang = "en-US";
        if (preferredVoice) utterance.voice = preferredVoice;
        utterance.onend = () => {
          if (!speechCancelledRef.current) { setIsSpeaking(false); setSpeakingMsgId(null); }
        };
        utterance.onerror = () => {
          if (!speechCancelledRef.current) { setIsSpeaking(false); setSpeakingMsgId(null); }
        };
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
        setSpeakingMsgId(botMessageId);
      }
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botMessageId
            ? {
              ...m,
              content: "⚠️ Sorry, I encountered an error. Please try again.",
            }
            : m,
        ),
      );
    } finally {
      setIsTyping(false);
    }
  };

  // Strip emojis and extra whitespace before speaking
  const stripEmojis = (str) =>
    str
      .replace(
        /[\u{1F000}-\u{1FFFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FEFF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA9F}\u{1FA70}-\u{1FAFF}\u{231A}-\u{231B}\u{23E9}-\u{23F3}\u{23F8}-\u{23FA}\u{25AA}-\u{25AB}\u{25B6}\u{25C0}\u{25FB}-\u{25FE}\u{2614}-\u{2615}\u{2648}-\u{2653}\u{267F}\u{2693}\u{26A1}\u{26AA}-\u{26AB}\u{26BD}-\u{26BE}\u{26C4}-\u{26C5}\u{26CE}\u{26D4}\u{26EA}\u{26F2}-\u{26F3}\u{26F5}\u{26FA}\u{26FD}\u{2702}\u{2705}\u{2708}-\u{270D}\u{270F}]/gu,
        ""
      )
      .replace(/\s{2,}/g, " ")
      .trim();

  const handleTextToSpeech = (text, msgId) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    // If currently speaking this message, stop it
    if (isSpeaking && speakingMsgId === msgId) {
      stopSpeech();
      return;
    }
    // If speaking something else, cancel that first
    stopSpeech();
    speechCancelledRef.current = false;
    const utterance = new SpeechSynthesisUtterance(stripEmojis(text));
    utterance.lang = "en-US";
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.onend = () => {
      if (!speechCancelledRef.current) { setIsSpeaking(false); setSpeakingMsgId(null); }
    };
    utterance.onerror = () => {
      if (!speechCancelledRef.current) { setIsSpeaking(false); setSpeakingMsgId(null); }
    };
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
    setSpeakingMsgId(msgId);
  };



  return {
    isOpen,
    setIsOpen,
    messages,
    input,
    setInput,
    isTyping,
    isSpeaking,
    speakingMsgId,
    showSuggestions,
    setShowSuggestions,
    activeTab,
    setActiveTab,
    emotion,
    setEmotion,
    suggestedQuestions,
    messagesEndRef,
    handleSend,
    handleTextToSpeech,
    stopSpeech,
    toggleGlobalVoice,
    isVoiceEnabled,
    preferredVoice,
    setPreferredVoice,
  };
}
