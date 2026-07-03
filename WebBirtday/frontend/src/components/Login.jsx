import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const card = {
  maxWidth: 400, margin: "80px auto", background: "#fff",
  padding: 32, borderRadius: 12, boxShadow: "0 2px 12px rgba(0,0,0,0.1)"
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(username, password);
      navigate("/");
    } catch (err) {
      console.error("Login error:", err.response?.data);
      setError(err.response?.data?.detail || "Неверный логин или пароль");
    }
  };

  return (
    <div style={card}>
      <h2 style={{ marginBottom: 20 }}>🎂 Вход</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input placeholder="Логин" value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={inputStyle} required />
        <input placeholder="Пароль" type="password" value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle} required />
        <button type="submit" style={btnStyle}>Войти</button>
      </form>
      <p style={{ marginTop: 12 }}>Нет аккаунта? <Link to="/register">Регистрация</Link></p>
    </div>
  );
}

const inputStyle = {
  display: "block", width: "100%", padding: 10, marginBottom: 12,
  border: "1px solid #ccc", borderRadius: 6, fontSize: 15
};
const btnStyle = {
  width: "100%", padding: 12, background: "#4a90d9", color: "#fff",
  border: "none", borderRadius: 6, fontSize: 16, cursor: "pointer"
};

