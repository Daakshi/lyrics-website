"use client";

import { useState } from "react";
import { X, Lock, User } from "lucide-react";

const Login = ({ close }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = () => {
    fetch(`/api/admin-login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username: username,
        password: password
      })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          localStorage.setItem("admin", "true");
          setError("");
          setTimeout(() => {
            close();
            window.location.reload();
          }, 500);
        } else {
          setError("Invalid credentials");
        }
      })
      .catch((err) => {
        console.log("Login error: ", err);
        setError("Login failed. Please try again.");
      });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-[100] p-4 backdrop-blur-sm animate-fadeIn">
      <div
        className="relative overflow-hidden animate-fadeInScale"
        style={{
          background: '#EDE4D8',
          border: '1px solid rgba(107,26,26,0.08)',
          borderRadius: '1.5rem',
          width: '100%',
          maxWidth: '440px',
          padding: '2.5rem',
          boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
        }}
      >
        {/* Header Row: Icon + Title + Close */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* Lock Icon Circle */}
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: 'rgba(107,26,26,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Lock size={20} style={{ color: '#6B1A1A' }} />
            </div>
            <h2
              className="font-serif font-bold text-[#4A1010]"
              style={{ fontSize: '1.5rem', margin: 0 }}
            >
              Admin Portal
            </h2>
          </div>

          {/* Close Button */}
          <button
            onClick={close}
            className="cursor-pointer transition-colors"
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(107,26,26,0.4)',
              padding: '0.5rem',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#6B1A1A'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(107,26,26,0.4)'}
          >
            <X size={22} />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div
            style={{
              background: 'rgba(254,226,226,0.8)',
              border: '1px solid #fca5a5',
              color: '#7f1d1d',
              borderRadius: '0.75rem',
              padding: '0.75rem',
              textAlign: 'center',
              fontSize: '0.8rem',
              fontWeight: '600',
              marginBottom: '1.5rem',
            }}
          >
            {error}
          </div>
        )}

        {/* Username Field */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label
            className="font-sans font-semibold text-[#4A1010]"
            style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem', marginLeft: '0.125rem' }}
          >
            Username
          </label>
          <div style={{ position: 'relative' }}>
            <User
              size={18}
              style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'rgba(107,26,26,0.3)',
              }}
            />
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="font-sans"
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.9)',
                border: '1px solid rgba(107,26,26,0.12)',
                borderRadius: '0.75rem',
                padding: '0.85rem 1rem 0.85rem 2.75rem',
                fontSize: '0.875rem',
                color: '#4A1010',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#C07A2B';
                e.target.style.boxShadow = '0 0 0 3px rgba(192,122,43,0.15)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(107,26,26,0.12)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>

        {/* Password Field */}
        <div style={{ marginBottom: '2rem' }}>
          <label
            className="font-sans font-semibold text-[#4A1010]"
            style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem', marginLeft: '0.125rem' }}
          >
            Password
          </label>
          <div style={{ position: 'relative' }}>
            <Lock
              size={18}
              style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'rgba(107,26,26,0.3)',
              }}
            />
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="font-sans"
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.9)',
                border: '1px solid rgba(107,26,26,0.12)',
                borderRadius: '0.75rem',
                padding: '0.85rem 1rem 0.85rem 2.75rem',
                fontSize: '0.875rem',
                color: '#4A1010',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#C07A2B';
                e.target.style.boxShadow = '0 0 0 3px rgba(192,122,43,0.15)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(107,26,26,0.12)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleLogin}
          className="cursor-pointer transition-colors font-sans"
          style={{
            width: '100%',
            background: '#6B1A1A',
            color: '#fff',
            border: 'none',
            borderRadius: '999px',
            padding: '0.9rem',
            fontSize: '0.9rem',
            fontWeight: '600',
            boxShadow: '0 2px 8px rgba(107,26,26,0.2)',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = '#4A1010'}
          onMouseLeave={(e) => e.currentTarget.style.background = '#6B1A1A'}
        >
          Access Dashboard
        </button>
      </div>
    </div>
  );
};

export default Login;
