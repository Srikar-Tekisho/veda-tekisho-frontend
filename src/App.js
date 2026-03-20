import React from "react";
import ChatWidget from "./views/ChatWidget";
import "./App.css";

import ErrorBoundary from "./components/ErrorBoundary";

function App() {
  return (
    <div className="App" style={{ fontFamily: "Inter, sans-serif" }}>
      <ErrorBoundary>

        {/* --- Navbar --- */}
        <nav
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 24px",
            background: "rgba(0,0,0,0.3)",
            backdropFilter: "blur(10px)",
            color: "white",
            position: "sticky",
            top: 0,
            zIndex: 50,
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <h2 style={{ fontWeight: "700", letterSpacing: "0.5px" }}>
            Tekisho<span style={{ color: "#facc15" }}> AI</span>
          </h2>

          <div style={{ display: "flex", gap: "20px", fontWeight: "500", flexWrap: "wrap" }}>
            <a href="#home" style={{ color: "white", textDecoration: "none" }}>Home</a>
            <a href="#services" style={{ color: "white", textDecoration: "none" }}>Services</a>
            <a href="#contact" style={{ color: "white", textDecoration: "none" }}>Contact</a>
          </div>
        </nav>

        {/* --- Hero Section --- */}
        <section
          id="home"
          style={{
            position: "relative",
            padding: "180px 20px 80px",
            textAlign: "center",
            minHeight: "60vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            zIndex: 2,
          }}
        >
          <h1
            style={{
              fontSize: "clamp(1.6rem, 5vw, 3rem)",
              color: "white",
              fontWeight: "700",
              marginBottom: "20px",
              textShadow: "2px 2px 6px rgba(0,0,0,0.7)",
            }}
          >
            Empowering Businesses with AI Innovation
          </h1>
          <p
            style={{
              color: "white",
              fontSize: "clamp(0.95rem, 2.5vw, 1.2rem)",
              maxWidth: "700px",
              margin: "0 auto 30px",
              lineHeight: "1.6",
              textShadow: "1px 1px 4px rgba(0,0,0,0.7)",
            }}
          >
            Tekisho AI helps organizations unlock the full potential
            of artificial intelligence through tailored AI solutions.
          </p>

          <button
            onClick={() => window.scrollTo({ top: 700, behavior: "smooth" })}
            style={{
              backgroundColor: "rgba(255,255,255,0.12)",
              color: "white",
              padding: "12px 25px",
              borderRadius: "30px",
              border: "1px solid rgba(255,255,255,0.2)",
              cursor: "pointer",
              fontSize: "1rem",
              fontWeight: "600",
              transition: "0.2s",
            }}
          >
            Learn More
          </button>
        </section>

        {/* --- Services Section --- */}
        <section
          id="services"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.03)",
            backdropFilter: "blur(15px)",
            padding: "80px 20px",
            textAlign: "center",
            borderTop: "1px solid rgba(255, 255, 255, 0.05)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
          }}
        >
          <h2
            style={{
              color: "#ffffff",
              fontSize: "2rem",
              marginBottom: "40px",
              fontWeight: "700",
              textShadow: "0 2px 10px rgba(0,0,0,0.5)",
            }}
          >
            Our Services
          </h2>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "30px",
              flexWrap: "wrap",
              maxWidth: "1000px",
              margin: "0 auto",
            }}
          >
            {[
              {
                title: "AI & Machine Learning",
                desc: "Intelligent automation and predictive analytics.",
              },
              {
                title: "Cloud & Data Solutions",
                desc: "Secure and scalable enterprise deployments.",
              },
              {
                title: "Integration Services",
                desc: "System and API integration for efficiency.",
              },
            ].map((service, index) => (
              <div
                key={index}
                style={{
                  width: "min(300px, 100%)",
                  padding: "25px",
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  backdropFilter: "blur(20px)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  borderRadius: "15px",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
                  transition: "all 0.3s ease",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-8px) scale(1.02)";
                  e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.12)";
                  e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,0.3)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0) scale(1)";
                  e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.08)";
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.2)";
                }}
              >
                <h3
                  style={{
                    color: "#ffffff",
                    fontSize: "1.3rem",
                    marginBottom: "10px",
                    fontWeight: "600",
                    textShadow: "0 1px 4px rgba(0,0,0,0.3)",
                  }}
                >
                  {service.title}
                </h3>
                <p style={{ color: "rgba(255, 255, 255, 0.85)", fontSize: "1rem", lineHeight: "1.6" }}>
                  {service.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* --- Contact Section --- */}
        <section
          id="contact"
          style={{
            backgroundColor: "transparent",
            color: "white",
            textAlign: "center",
            padding: "80px 20px",
          }}
        >
          <h2
            style={{
              fontSize: "2rem",
              marginBottom: "20px",
              fontWeight: "700",
            }}
          >
            Get in Touch
          </h2>
          <button
            onClick={() => alert("Contact form coming soon!")}
            style={{
              marginTop: "25px",
              backgroundColor: "#facc15",
              color: "#1e3a8a",
              padding: "12px 25px",
              borderRadius: "25px",
              border: "none",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Contact Us
          </button>
        </section>

        {/* --- Footer --- */}
        <footer
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            backdropFilter: "blur(10px)",
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            color: "rgba(255, 255, 255, 0.6)",
            padding: "15px",
            fontSize: "0.9rem",
            textAlign: "center",
          }}
        >
          © {new Date().getFullYear()} Tekisho AI — All Rights Reserved
        </footer>

      </ErrorBoundary>

      {/* Separate Error Boundary for Widget so that landing page might survive if widget fails */}
      <ErrorBoundary>
        <ChatWidget />
      </ErrorBoundary>
    </div>
  );
}

export default App;
