// src/ChatTab.jsx
import React from "react";
import ReactMarkdown from "react-markdown";
import { Send, Volume2, VolumeX, StopCircle } from "lucide-react";

export default function ChatTab({
  messages,
  isTyping,
  showSuggestions,
  suggestedQuestions,
  input,
  setInput,
  onSend,
  handleTextToSpeech,
  toggleGlobalVoice,
  isVoiceEnabled,
  isSpeaking,
  speakingMsgId,
  messagesEndRef,
}) {
  // Helper to format time (mock or real)
  const getCurrentTime = () => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      {/* Messages Area - Scrollable */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px", paddingBottom: "8px" }}>
        {messages.map((msg, idx) => {
          const isEmptyAssistant =
            msg.type === "assistant" &&
            (!msg.content || !msg.content.trim()) &&
            (!msg.followUps || msg.followUps.length === 0) &&
            (!msg.citations || msg.citations.length === 0);

          if (isEmptyAssistant) return null;

          return (
            <div
              key={msg.id || idx}
              style={{
                marginBottom: "8px",
                display: "flex",
                justifyContent: msg.type === "user" ? "flex-end" : "flex-start",
                alignItems: "flex-start",
              }}
            >
              {/* Message Content */}
              <div style={{ 
                maxWidth: "85%",
                minWidth: 0,
                display: "flex", 
                flexDirection: "column", 
                alignItems: msg.type === "user" ? "flex-end" : "flex-start",
                overflow: "hidden",
              }}>
                {/* Name Label for Assistant */}
                {msg.type === "assistant" && (
                  <span
                    style={{
                      color: "#3B82F6",
                      fontSize: "11px",
                      fontWeight: "700",
                      marginBottom: "2px",
                      marginLeft: "0",
                    }}
                  >VEDA
                  </span>
                )}

                {/* Bubble */}
                <div
                  className="msg-bubble-content"
                  style={{
                    padding: "10px 15px",
                    borderRadius: msg.type === "user" ? "16px 16px 0 16px" : "0 16px 16px 16px",
                    backgroundColor: msg.type === "assistant" ? "#FFFFFF" : "#3B82F6",
                    color: msg.type === "assistant" ? "#1e293b" : "#FFFFFF",
                    boxShadow: msg.type === "assistant"
                      ? "0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)"
                      : "0 4px 12px rgba(59, 130, 246, 0.3)",
                    border: msg.type === "assistant" ? "1px solid #F1F5F9" : "none",
                    fontSize: "14px",
                    lineHeight: "1.6",
                    position: "relative",
                    wordWrap: "break-word",
                    overflowWrap: "break-word",
                    wordBreak: "break-word",
                    minWidth: 0,
                    maxWidth: "100%",
                  }}
                >
                  <ReactMarkdown
                    components={{
                      p: ({ node, ...props }) => <p style={{ textAlign: 'left' }} {...props} />,
                      ul: ({ node, ...props }) => <ul style={{ listStyleType: 'disc' }} {...props} />,
                      ol: ({ node, ...props }) => <ol style={{ listStyleType: 'decimal' }} {...props} />,
                      li: ({ node, ...props }) => <li style={{ marginBottom: '2px', lineHeight: '1.5', textAlign: 'left' }} {...props} />,
                      strong: ({ node, ...props }) => <strong style={{ fontWeight: 700, color: msg.type === "assistant" ? "#1e40af" : "#FFFFFF" }} {...props} />,
                      // eslint-disable-next-line jsx-a11y/heading-has-content
                      h1: ({ node, ...props }) => <h1 style={{ fontSize: '18px', fontWeight: 700, margin: '8px 0 4px 0', lineHeight: '1.4' }} {...props} />,
                      // eslint-disable-next-line jsx-a11y/heading-has-content
                      h2: ({ node, ...props }) => <h2 style={{ fontSize: '16px', fontWeight: 700, margin: '8px 0 4px 0', lineHeight: '1.4' }} {...props} />,
                      // eslint-disable-next-line jsx-a11y/heading-has-content
                      h3: ({ node, ...props }) => <h3 style={{ fontSize: '15px', fontWeight: 600, margin: '6px 0 4px 0', lineHeight: '1.4' }} {...props} />,
                      code: ({ node, inline, ...props }) => 
                        inline ? 
                          <code style={{ backgroundColor: msg.type === "assistant" ? '#f1f5f9' : 'rgba(255,255,255,0.2)', padding: '2px 4px', borderRadius: '4px', fontSize: '13px', fontFamily: 'monospace' }} {...props} /> :
                          <code style={{ display: 'block', backgroundColor: msg.type === "assistant" ? '#f1f5f9' : 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '8px', fontSize: '13px', fontFamily: 'monospace', overflowX: 'auto', margin: '4px 0' }} {...props} />,
                      blockquote: ({ node, ...props }) => <blockquote style={{ borderLeft: '3px solid #3B82F6', paddingLeft: '12px', margin: '4px 0', fontStyle: 'italic', color: msg.type === "assistant" ? '#64748b' : '#e2e8f0' }} {...props} />,
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                </div>



                {/* Assistant Footer Actions (Listen, Time) */}
                {msg.type === "assistant" && (
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px", marginLeft: "2px" }}>
                    <button
                      onClick={() => handleTextToSpeech(msg.content, msg.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        background: (isSpeaking && speakingMsgId === msg.id) ? "rgba(239, 68, 68, 0.08)" : "none",
                        border: (isSpeaking && speakingMsgId === msg.id) ? "1px solid rgba(239, 68, 68, 0.3)" : "none",
                        borderRadius: "12px",
                        color: (isSpeaking && speakingMsgId === msg.id) ? "#ef4444" : "#94a3b8",
                        fontSize: "11px",
                        fontWeight: "500",
                        cursor: "pointer",
                        padding: (isSpeaking && speakingMsgId === msg.id) ? "2px 8px" : "0",
                        transition: "all 0.2s ease",
                      }}
                    >
                      {(isSpeaking && speakingMsgId === msg.id) ? (
                        <StopCircle size={12} />
                      ) : (
                        <Volume2 size={12} />
                      )}
                      {(isSpeaking && speakingMsgId === msg.id) ? "Stop" : "Listen"}
                    </button>
                    <span style={{ fontSize: "11px", color: "#cbd5e1" }}>•</span>
                    <span style={{ fontSize: "11px", color: "#94a3b8" }}>
                      {getCurrentTime()}
                    </span>
                  </div>
                )}

                {/* Follow-up suggestions (Pills) */}
                {msg.type === "assistant" && msg.followUps && msg.followUps.length > 0 && (
                  <div style={{ marginTop: "6px", display: "flex", flexDirection: "column", gap: "6px" }}>
                    {msg.followUps.map((fq, index) => (
                      <button
                        key={index}
                        onClick={() => onSend(fq)}
                        style={{
                          padding: "8px 14px",
                          borderRadius: "18px",
                          background: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
                          border: "1px solid #BFDBFE",
                          color: "#2563EB",
                          fontSize: "12px",
                          fontWeight: "600",
                          cursor: "pointer",
                          boxShadow: "0 2px 6px rgba(59, 130, 246, 0.15)",
                          textAlign: "left",
                          transition: "all 0.2s",
                          width: "fit-content",
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.transform = "translateX(4px)";
                          e.target.style.boxShadow = "0 4px 10px rgba(59, 130, 246, 0.25)";
                          e.target.style.borderColor = "#93C5FD";
                          e.target.style.background = "linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)";
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = "translateX(0)";
                          e.target.style.boxShadow = "0 2px 6px rgba(59, 130, 246, 0.15)";
                          e.target.style.borderColor = "#BFDBFE";
                          e.target.style.background = "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)";
                        }}
                      >
                        {fq}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "8px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <span style={{ color: "#3B82F6", fontSize: "11px", fontWeight: "700", marginBottom: "2px" }}>VEDA</span>
              <div style={{
                padding: "10px 15px",
                borderRadius: "0 16px 16px 16px",
                backgroundColor: "#FFFFFF",
                boxShadow: "0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
                border: "1px solid #F1F5F9",
                display: "flex",
                alignItems: "center",
                gap: "5px",
              }}>
                <style>{`
                  @keyframes typingDot {
                    0%, 60%, 100% { opacity: 0.2; transform: translateY(0); }
                    30% { opacity: 1; transform: translateY(-4px); }
                  }
                `}</style>
                {[0, 1, 2].map(i => (
                  <span key={i} style={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "50%",
                    backgroundColor: "#94a3b8",
                    display: "inline-block",
                    animation: `typingDot 1.2s ease-in-out infinite`,
                    animationDelay: `${i * 0.2}s`,
                  }} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Global Suggestions — inline below messages */}
        {showSuggestions && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              padding: "4px 0 8px 0",
            }}
          >
            {suggestedQuestions.map((q, index) => (
              <button
                key={index}
                onClick={() => onSend(q)}
                style={{
                  padding: "8px 14px",
                  borderRadius: "18px",
                  background: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
                  border: "1px solid #BFDBFE",
                  color: "#2563EB",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                  boxShadow: "0 2px 6px rgba(59, 130, 246, 0.15)",
                  textAlign: "left",
                  transition: "all 0.2s",
                  width: "fit-content",
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = "translateX(4px)";
                  e.target.style.boxShadow = "0 4px 10px rgba(59, 130, 246, 0.25)";
                  e.target.style.borderColor = "#93C5FD";
                  e.target.style.background = "linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = "translateX(0)";
                  e.target.style.boxShadow = "0 2px 6px rgba(59, 130, 246, 0.15)";
                  e.target.style.borderColor = "#BFDBFE";
                  e.target.style.background = "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)";
                }}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div
        style={{
          flexShrink: 0,
          padding: "8px 12px 12px 12px",
          backgroundColor: "transparent",
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
            borderRadius: "50px", // Pill shape
            backgroundColor: "white",
            border: "1px solid #f1f5f9",
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder="Ask me anything..."
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              padding: "16px 24px",
              fontSize: "15px",
              borderRadius: "50px",
              background: "transparent",
              color: "#334155",
            }}
          />
          <div style={{
            display: "flex",
            alignItems: "center",
            position: "absolute",
            right: "8px",
            top: "50%",
            transform: "translateY(-50%)",
            gap: "4px"
          }}>
            {/* GLOBAL VOICE TOGGLE BUTTON */}
            <button
              onClick={() => toggleGlobalVoice()}
              style={{
                backgroundColor: "transparent",
                borderRadius: "50%",
                padding: "8px",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s",
                animation: isSpeaking ? "voicePulse 1.5s infinite" : "none"
              }}
              title={isVoiceEnabled ? "Mute Voice Output" : "Enable Voice Output"}
            >
              <div style={{
                background: "#F3F4F6",
                padding: "8px",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                {isVoiceEnabled ? (
                  <Volume2 
                    size={18} 
                    color={isSpeaking ? "#2563eb" : "#64748b"} 
                    style={{ transform: isSpeaking ? "scale(1.1)" : "scale(1)", transition: "all 0.2s" }} 
                  />
                ) : (
                  <VolumeX size={18} color="#ef4444" />
                )}
              </div>
            </button>

            {/* SEND BUTTON */}
            <button
              onClick={() => onSend()}
              disabled={!input.trim()}
              style={{
                backgroundColor: "transparent",
                borderRadius: "50%",
                padding: "8px",
                border: "none",
                cursor: input.trim() ? "pointer" : "default",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s",
              }}
            >
              <div style={{
                background: input.trim() ? "#F3F4F6" : "#F3F4F6",
                padding: "8px",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                <Send size={18} color={input.trim() ? "#3B82F6" : "#cbd5e1"} style={{ transform: input.trim() ? "scale(1.1)" : "scale(1)", transition: "all 0.2s" }} />
              </div>
            </button>
          </div>
        </div>
      </div>


    </div>
  );
}
