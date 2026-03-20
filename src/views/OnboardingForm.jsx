import React, { useState } from "react";
import { User, Mail, Phone, ArrowRight } from "lucide-react";

export default function OnboardingForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear error on interact
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Invalid email format";
    if (!formData.phone.trim()) newErrors.phone = "Phone is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(formData);
  };

  return (
    <div style={{
      flex: 1,
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      padding: "24px",
      background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
      height: "100%",
      position: "relative",
    }}>
      <div style={{
        background: "rgba(255, 255, 255, 0.8)",
        backdropFilter: "blur(16px)",
        borderRadius: "20px",
        padding: "36px 28px",
        width: "100%",
        maxWidth: "340px",
        boxShadow: "0 10px 40px rgba(0, 0, 0, 0.08)",
        border: "1px solid rgba(255, 255, 255, 0.6)",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
        textAlign: "center",
      }}>
        
        <div>
          <h2 style={{ 
            margin: "0 0 8px 0", 
            fontSize: "1.5rem", 
            color: "#1e293b",
            fontWeight: "700" 
          }}>
            Welcome to Tekisho
          </h2>
          <p style={{ margin: 0, color: "#64748b", fontSize: "0.95rem", lineHeight: "1.4" }}>
            Please enter your details to start chatting with Veda.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          
          {/* Name Field */}
          <div style={{ position: "relative" }}>
            <User size={18} color="#94a3b8" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }} />
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "14px 14px 14px 44px",
                borderRadius: "12px",
                border: errors.name ? "1px solid #ef4444" : "1px solid #cbd5e1",
                backgroundColor: "rgba(255, 255, 255, 0.9)",
                fontSize: "0.95rem",
                color: "#334155",
                outline: "none",
                transition: "all 0.2s",
              }}
              onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
              onBlur={(e) => !errors.name && (e.target.style.borderColor = "#cbd5e1")}
            />
            {errors.name && <span style={{ color: "#ef4444", fontSize: "0.75rem", position: "absolute", bottom: "-18px", left: "4px" }}>{errors.name}</span>}
          </div>

          {/* Email Field */}
          <div style={{ position: "relative", marginTop: errors.name ? "4px" : "0" }}>
            <Mail size={18} color="#94a3b8" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }} />
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "14px 14px 14px 44px",
                borderRadius: "12px",
                border: errors.email ? "1px solid #ef4444" : "1px solid #cbd5e1",
                backgroundColor: "rgba(255, 255, 255, 0.9)",
                fontSize: "0.95rem",
                color: "#334155",
                outline: "none",
                transition: "all 0.2s",
              }}
              onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
              onBlur={(e) => !errors.email && (e.target.style.borderColor = "#cbd5e1")}
            />
            {errors.email && <span style={{ color: "#ef4444", fontSize: "0.75rem", position: "absolute", bottom: "-18px", left: "4px" }}>{errors.email}</span>}
          </div>

          {/* Phone Field */}
          <div style={{ position: "relative", marginTop: errors.email ? "4px" : "0" }}>
            <Phone size={18} color="#94a3b8" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }} />
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "14px 14px 14px 44px",
                borderRadius: "12px",
                border: errors.phone ? "1px solid #ef4444" : "1px solid #cbd5e1",
                backgroundColor: "rgba(255, 255, 255, 0.9)",
                fontSize: "0.95rem",
                color: "#334155",
                outline: "none",
                transition: "all 0.2s",
              }}
              onFocus={(e) => e.target.style.borderColor = "#3b82f6"}
              onBlur={(e) => !errors.phone && (e.target.style.borderColor = "#cbd5e1")}
            />
            {errors.phone && <span style={{ color: "#ef4444", fontSize: "0.75rem", position: "absolute", bottom: "-18px", left: "4px" }}>{errors.phone}</span>}
          </div>

          <button
            type="submit"
            style={{
              marginTop: "16px",
              padding: "14px",
              borderRadius: "12px",
              border: "none",
              background: "linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)",
              color: "white",
              fontSize: "1rem",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 6px 16px rgba(37, 99, 235, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 12px rgba(37, 99, 235, 0.3)";
            }}
          >
            Start Chat <ArrowRight size={18} />
          </button>
        </form>

      </div>
    </div>
  );
}
