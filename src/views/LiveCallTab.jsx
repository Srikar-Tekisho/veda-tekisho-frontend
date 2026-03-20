import React, { useState, useRef, useEffect } from "react";
import { Mic, MicOff } from "lucide-react";

const LiveCallTab = () => {
  const [isCalling, setIsCalling] = useState(false);
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [status, setStatus] = useState("Tap microphone to talk with Veda");
  const pcRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const dataChannelRef = useRef(null);
  const videoRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);

  const startCall = async () => {
    try {
      setStatus("Connecting to Veda...");

      // Request realtime session from backend
      // Request realtime session from backend
      const API_URL = process.env.REACT_APP_API_URL;
      const resp = await fetch(`${API_URL}/realtime-session`);
      const session = await resp.json();

      console.log("Session received:", session);

      const secret = session.client_secret?.value;
      if (!secret) {
        console.error("Missing client_secret:", session);
        setStatus("No access token from server ❌");
        return;
      }

      const pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      });

      // Create data channel for sending events to OpenAI Realtime API
      // Must be ordered and have the correct label for OpenAI
      const dataChannel = pc.createDataChannel("oai-events", { ordered: true });
      dataChannelRef.current = dataChannel;

      dataChannel.onopen = () => {
        console.log("Data channel opened - triggering Veda greeting");
        
        // Small delay to ensure connection is stable
        setTimeout(() => {
          // Trigger Veda to proactively greet the user using session instructions
          const greetingEvent = {
            type: "response.create",
            response: {
              modalities: ["audio", "text"],
            }
          };
          dataChannel.send(JSON.stringify(greetingEvent));
          setStatus("Veda is greeting you...");
        }, 500);
      };

      dataChannel.onerror = (error) => {
        console.error("❌ Data channel error:", error);
      };

      dataChannel.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          console.log("📨 Received event:", msg.type);
          
          // Update status based on conversation state
          if (msg.type === "response.audio_transcript.done") {
            setStatus("Listening — speak now");
          } else if (msg.type === "response.audio.delta" || msg.type === "response.audio.started" || msg.type === "response.audio_transcript.delta") {
            setStatus("Veda is speaking...");
            setIsAISpeaking(true);
          } else if (msg.type === "input_audio_buffer.speech_started") {
            setStatus("Listening — speak now");
          } else if (msg.type === "error") {
            console.error("OpenAI error:", msg.error);
            setStatus("Error: " + (msg.error?.message || "Unknown error"));
            setIsAISpeaking(false);
          }
        } catch (e) {
          // Non-JSON message, ignore
        }
      };

      // Monitor connection state
      pc.onconnectionstatechange = () => {
        console.log("🔗 Connection state:", pc.connectionState);
        if (pc.connectionState === "failed" || pc.connectionState === "disconnected") {
          setStatus("❌ Connection lost. Please try again.");
          setIsCalling(false);
        }
      };

      pc.oniceconnectionstatechange = () => {
        console.log("🧊 ICE state:", pc.iceConnectionState);
      };

      pc.ontrack = (event) => {
        console.log("🔊 Audio received from AI");

        // Start wave animation when AI speaks
        document.querySelectorAll(".wave-bar").forEach((bar) => {
          bar.style.animationPlayState = "running";
        });

        remoteAudioRef.current.srcObject = event.streams[0];
        
        // Set up audio analysis for lip-sync
        try {
          const audioContext = new (window.AudioContext || window.webkitAudioContext)();
          audioContextRef.current = audioContext;
          
          const source = audioContext.createMediaStreamSource(event.streams[0]);
          const analyser = audioContext.createAnalyser();
          analyser.fftSize = 256;
          analyserRef.current = analyser;
          
          source.connect(analyser);
          
          // Monitor audio levels
          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const checkAudioLevel = () => {
            if (!analyserRef.current) return;
            
            analyser.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
            
            // If audio level is above threshold, AI is speaking
            if (average > 5) {
              setIsAISpeaking(true);
            } else {
              setIsAISpeaking(false);
            }
            
            requestAnimationFrame(checkAudioLevel);
          };
          
          checkAudioLevel();
        } catch (err) {
          console.error("Audio analysis setup error:", err);
        }
      };

      // Get microphone access with noise suppression
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
          sampleRate: 48000
        }
      });
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      // Send WebRTC offer through backend proxy to avoid CORS
      const sdpResp = await fetch(`${API_URL}/realtime-session/sdp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sdp: offer.sdp, token: secret }),
      });

      if (!sdpResp.ok) {
        const errorText = await sdpResp.text();
        console.error("SDP response error:", sdpResp.status, errorText);
        throw new Error(`SDP exchange failed: ${errorText}`);
      }

      const answer = await sdpResp.text();
      console.log("📝 SDP answer received, length:", answer.length);
      await pc.setRemoteDescription({ type: "answer", sdp: answer });

      pcRef.current = pc;
      setIsCalling(true);
      setStatus("Connected! Veda will greet you...");
      setIsAISpeaking(true); // Start with AI speaking since greeting will play
    } catch (error) {
      console.error("Realtime error:", error);
      setStatus(`Failed to connect: ${error.message} ❌`);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    const localPcRef = pcRef;
    const localAudioRef = remoteAudioRef;
    const localDataChannelRef = dataChannelRef;
    const localVideoRef = videoRef;
    const localAudioContextRef = audioContextRef;

    return () => {
      if (localDataChannelRef.current) {
        localDataChannelRef.current.close();
        localDataChannelRef.current = null;
      }
      if (localPcRef.current) {
        console.log("Cleaning up live call on unmount");
        localPcRef.current.close();
        localPcRef.current = null;
      }
      if (localAudioRef.current) {
        localAudioRef.current.pause();
        localAudioRef.current.srcObject = null;
      }
      if (localVideoRef.current) {
        localVideoRef.current.pause();
      }
      if (localAudioContextRef.current) {
        localAudioContextRef.current.close();
      }
    };
  }, []);

  // Control video playback based on AI speaking state (lip-sync)
  useEffect(() => {
    if (!videoRef.current || !isCalling) return;
    
    if (isAISpeaking) {
      videoRef.current.play().catch(err => console.log("Video play error:", err));
    } else {
      videoRef.current.pause();
    }
  }, [isAISpeaking, isCalling]);

  const endCall = () => {
    if (dataChannelRef.current) {
      dataChannelRef.current.close();
      dataChannelRef.current = null;
    }

    if (pcRef.current) {
      pcRef.current.getSenders().forEach((sender) => sender.track?.stop());
      pcRef.current.close();
      pcRef.current = null;
    }

    // Stop animation when call ends
    document.querySelectorAll(".wave-bar").forEach((bar) => {
      bar.style.animationPlayState = "paused";
    });

    // Clean up audio context
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;

    // Pause video when call ends
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }

    setIsCalling(false);
    setIsAISpeaking(false);
    setStatus("Call ended. Tap mic to talk again.");
  };

  return (
    <div
      style={{
        padding: "30px",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <p style={{ marginBottom: "20px", fontSize: "1.1rem", color: "#444" }}>
        {status}
      </p>

      {/* Wave Animation */}
      {isCalling && (
        <div
          id="voice-wave"
          style={{
            width: "120px",
            height: "50px",
            margin: "0 auto 20px",
            display: "flex",
            alignItems: "flex-end",
            gap: "4px",
          }}
        >
          {[...Array(5)].map((_, i) => (
            <div key={i} className="wave-bar"></div>
          ))}
        </div>
      )}

      {/* Video Element */}
      <video
        ref={videoRef}
        src="/talkingveda.mp4"
        loop
        muted
        playsInline
        style={{
          width: "100%",
          maxWidth: "900px",
          borderRadius: "20px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
          opacity: isCalling && isAISpeaking ? 1 : 0.6,
          transition: "opacity 0.3s ease",
          marginBottom: "30px",
        }}
      />

      <button
        onClick={isCalling ? endCall : startCall}
        style={{
          background: isCalling ? "#dc2626" : "#22c55e",
          color: "white",
          border: "none",
          padding: "18px 30px",
          fontSize: "18px",
          borderRadius: "100px",
          cursor: "pointer",
          display: "flex",
          gap: "10px",
          justifyContent: "center",
          alignItems: "center",
          boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
          transition: "0.2s",
        }}
      >
        {isCalling ? <MicOff size={20} /> : <Mic size={20} />}
        {isCalling ? "End Call" : "Tap to Talk"}
      </button>

      {/* Audio received from AI */}
      <audio ref={remoteAudioRef} autoPlay style={{ display: "none" }} />
    </div>
  );
};

export default LiveCallTab;
