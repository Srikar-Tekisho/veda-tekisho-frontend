// src/views/ChatWidget.jsx
import React, { useState, useEffect } from "react";
import { X, MessageSquare, Mic, Compass } from "lucide-react";

import ChatTab from "./ChatTab";
import ExplorerTab from "./ExplorerTab";
import LiveCallTab from "./LiveCallTab";
import { useChatViewModel } from "../viewmodels/chatViewModel";

export default function ChatWidget() {
  const {
    isOpen,
    setIsOpen,
    messages,
    input,
    setInput,
    isTyping,
    isSpeaking,
    speakingMsgId,
    showSuggestions,
    activeTab,
    setActiveTab,
    suggestedQuestions,
    messagesEndRef,
    handleSend,
    handleTextToSpeech,
    toggleGlobalVoice,
    isVoiceEnabled,
  } = useChatViewModel();

  // Floating message state
  const [showFloatingMessage, setShowFloatingMessage] = useState(true);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  const floatingMessages = [
    "Hi there! I'm Veda, your assistant",
    "Need help? I'm here for you!",
    "Hey! Got any questions?",
    "Hello! Let me assist you today",
    "Hi! Looking for something?",
    "Welcome! How can I help?",
  ];

  // Rotate messages every 5 minutes and show/hide the bubble
  useEffect(() => {
    if (isOpen) {
      setShowFloatingMessage(false);
      return;
    }

    // Show message when chat is closed
    setShowFloatingMessage(true);

    // Change message every 3 minutes (180000ms)
    const messageInterval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % floatingMessages.length);
    }, 180000);

    return () => {
      clearInterval(messageInterval);
    };
  }, [isOpen, floatingMessages.length]);

  // When user clicks X in the header
  const handleClose = () => {
    if (typeof window !== "undefined") window.speechSynthesis.cancel();
    setIsOpen(false);
  };

  return (
    <>
      {/* FLOATING CHAT BUTTON */}
      {!isOpen && (
        <>
          <style>
            {`
              @keyframes chatbot-pulse {
                0% {
                  box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.7), 0 25px 50px -12px rgba(0,0,0,0.25);
                }
                50% {
                  box-shadow: 0 0 0 15px rgba(37, 99, 235, 0), 0 25px 50px -12px rgba(0,0,0,0.25);
                }
                100% {
                  box-shadow: 0 0 0 0 rgba(37, 99, 235, 0), 0 25px 50px -12px rgba(0,0,0,0.25);
                }
              }
              @keyframes chatbot-glow {
                0%, 100% {
                  border-color: rgba(255, 255, 255, 1);
                  transform: scale(1);
                }
                50% {
                  border-color: rgba(37, 99, 235, 1);
                  transform: scale(1.05);
                }
              }
              @keyframes message-slide-up {
                0% {
                  opacity: 0;
                  transform: translateY(8px);
                }
                100% {
                  opacity: 1;
                  transform: translateY(0);
                }
              }
              @keyframes emoji-wave {
                0%, 100% { transform: rotate(0deg); }
                25% { transform: rotate(20deg); }
                75% { transform: rotate(-10deg); }
              }
              @keyframes emoji-bounce {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-3px); }
              }
              @keyframes gradient-shift {
                0% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
                100% { background-position: 0% 50%; }
              }
            `}
          </style>

          {/* Floating Message — absolutely fixed above the button, never moves it */}
          {showFloatingMessage && (
            <div
              className="chat-float-bubble"
              onClick={() => setIsOpen(true)}
              style={{
                position: "fixed",
                bottom: "92px",
                right: "20px",
                zIndex: 9999,
                maxWidth: "200px",
                background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)",
                backgroundSize: "200% 200%",
                animation: "message-slide-up 0.5s ease-out, gradient-shift 4s ease infinite",
                padding: "8px 14px",
                borderRadius: "16px",
                cursor: "pointer",
                boxShadow: "0 4px 15px rgba(99, 102, 241, 0.35)",
              }}
            >
              <div style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "6px",
              }}>
                <span style={{
                  color: "white",
                  fontSize: "12px",
                  fontWeight: "600",
                  textShadow: "0 1px 2px rgba(0,0,0,0.2)",
                  lineHeight: "1.4",
                  wordBreak: "break-word",
                }}>
                  {floatingMessages[currentMessageIndex]}
                </span>
              </div>
            </div>
          )}

          {/* Chat button — always locked at bottom: 20px, right: 20px */}
          <button
            className="chat-float-button"
            onClick={() => setIsOpen(true)}
            style={{
              position: "fixed",
              bottom: "20px",
              right: "20px",
              zIndex: 9999,
              width: "62px",
              height: "62px",
              borderRadius: "50%",
              backgroundColor: "transparent",
              border: "3px solid white",
              padding: 0,
              cursor: "pointer",
              overflow: "hidden",
              animation: "chatbot-pulse 2s infinite ease-in-out, chatbot-glow 2s infinite ease-in-out",
            }}
          >
            <video
              src="/welcome_video.mp4"
              autoPlay
              loop
              muted
              playsInline
              disablePictureInPicture
              controlsList="nodownload nofullscreen noremoteplayback"
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center center",
              }}
            />
          </button>
        </>
      )}

      {/* MAIN CHAT WIDGET */}
      {isOpen && (
        <div
          className="chat-widget-open"
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            width: "370px",
            height: "min(560px, calc(100vh - 40px))",
            backgroundColor: "rgb(49, 121, 224)",
            borderRadius: "16px",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            zIndex: 9999,
          }}
        >
          {/* HEADER */}
          <div
            style={{
              position: "relative",
              padding: "14px 18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
              overflow: "hidden",
            }}
          >
            {/* BACKGROUND VIDEO */}
            <video
              src="/header-bg.mp4"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                zIndex: 0,
                opacity: 0.4,
                filter: "blur(1px) brightness(0.9)",
                pointerEvents: "none",
              }}
            />

            <div style={{ display: "flex", alignItems: "center", gap: "12px", position: "relative", zIndex: 2 }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  border: "2px solid rgba(147, 51, 234, 0.6)",
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                <video
                  src="/welcome_video.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  disablePictureInPicture
                  controlsList="nodownload nofullscreen noremoteplayback"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: "scale(1.15)",
                  }}
                />
              </div>
              <div>
                <div style={{ fontSize: "20px", fontWeight: "700" }}>Veda</div>
                <div style={{ fontSize: "13px", color: "#475569" }}>
                  Company Assistant
                </div>
              </div>
            </div>

            {/* X → Close widget + show popup */}
            <button
              onClick={handleClose}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                position: "relative",
                zIndex: 2,
              }}
            >
              <X size={25} color="blue" />
            </button>
          </div>

          {/* BODY */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden", // Let children handle scroll
              background: "#ffffff",
              position: "relative",
            }}
          >
            {activeTab === "chat" && (
              <div style={{ flex: 1, height: "100%", overflow: "hidden" }}>
                <ChatTab
                  messages={messages}
                  isTyping={isTyping}
                  showSuggestions={showSuggestions}
                  suggestedQuestions={suggestedQuestions}
                  input={input}
                  setInput={setInput}
                  onSend={handleSend}
                  handleTextToSpeech={handleTextToSpeech}
                  toggleGlobalVoice={toggleGlobalVoice}
                  isVoiceEnabled={isVoiceEnabled}
                  isSpeaking={isSpeaking}
                  speakingMsgId={speakingMsgId}
                  messagesEndRef={messagesEndRef}
                />
              </div>
            )}

            {activeTab === "livecall" && (
              <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
                <LiveCallTab />
              </div>
            )}

            {activeTab === "explore" && (
              <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
                <ExplorerTab />
              </div>
            )}
          </div>

          {/* BOTTOM TABS - UPDATED ICONS */}
          <div
            style={{
              borderTop: "1px solid #e2e8f0",
              background: "white",
              display: "flex",
              justifyContent: "space-around",
              padding: "10px 0",
            }}
          >
            {/* Chat */}
            <button
              onClick={() => {
                setActiveTab("chat");
                if (typeof window !== "undefined") window.speechSynthesis.cancel();
              }}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: activeTab === "chat" ? "#2563eb" : "#64748b",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transition: "color 0.2s"
              }}
            >
              <MessageSquare
                size={activeTab === "chat" ? 22 : 20}
                strokeWidth={activeTab === "chat" ? 2.5 : 1.8}
                style={{ transition: "all 0.2s" }}
              />
              <span style={{ fontSize: "12px", marginTop: "2px", fontWeight: activeTab === "chat" ? "600" : "500" }}>Chat</span>
            </button>

            {/* Live Call */}
            <button
              onClick={() => {
                setActiveTab("livecall");
                if (typeof window !== "undefined") window.speechSynthesis.cancel();
              }}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: activeTab === "livecall" ? "#2563eb" : "#64748b",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transition: "color 0.2s"
              }}
            >
              <Mic
                size={activeTab === "livecall" ? 22 : 20}
                strokeWidth={activeTab === "livecall" ? 2.5 : 1.8}
                style={{ transition: "all 0.2s" }}
              />
              <span style={{ fontSize: "12px", marginTop: "2px", fontWeight: activeTab === "livecall" ? "600" : "500" }}>Voice</span>
            </button>

            {/* Explore */}
            <button
              onClick={() => {
                setActiveTab("explore");
                if (typeof window !== "undefined") window.speechSynthesis.cancel();
              }}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: activeTab === "explore" ? "#2563eb" : "#64748b",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transition: "color 0.2s"
              }}
            >
              <Compass
                size={activeTab === "explore" ? 22 : 20}
                strokeWidth={activeTab === "explore" ? 2.5 : 1.8}
                style={{ transition: "all 0.2s" }}
              />
              <span style={{ fontSize: "12px", marginTop: "2px", fontWeight: activeTab === "explore" ? "600" : "500" }}>Explore</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
