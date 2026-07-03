import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const card = {
  maxWidth: 400, margin: "80px auto", background: "#fff",
  padding: 32, borderRadius: 12, boxShadow: "0 2px 12px rgba(0,0,0,0.1)"
};
const inputStyle = {
  display: "block", width: "100%", padding: 10, marginBottom: 12,
  border: "1px solid #ccc", borderRadius: 6, fontSize: 15
};
const btnStyle = {
  width: "100%", padding: 12, background: "#4a90d9", color: "#fff",
  border: "none", borderRadius: 6, fontSize: 16, cursor: "pointer"
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "", name: "", birthday: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(form.username, form.password, form.name, form.birthday);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.detail || "Ошибка регистрации");
    }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div style={card}>
      <h2 style={{ marginBottom: 20 }}>🎂 Регистрация</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input placeholder="Логин" value={form.username} onChange={set("username")}
          style={inputStyle} required />
        <input placeholder="Пароль" type="password" value={form.password}
          onChange={set("password")} style={inputStyle} required />
        <input placeholder="Ваше имя" value={form.name} onChange={set("name")}
          style={inputStyle} required />
        <label style={{ fontSize: 14, color: "#666" }}>Дата рождения</label>
        <input type="date" value={form.birthday} onChange={set("birthday")}
          style={inputStyle} required />
        <button type="submit" style={btnStyle}>Зарегистрироваться</button>
      </form>
      <p style={{ marginTop: 12 }}>Есть аккаунт? <Link to="/login">Вход</Link></p>
    </div>
  );
}