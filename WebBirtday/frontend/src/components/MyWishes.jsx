import React, { useEffect, useState } from "react";
import api from "../api";

const inputStyle = {
  padding: 8, border: "1px solid #ccc", borderRadius: 6, fontSize: 14
};
const sectionStyle = {
  background: "#fff", padding: 20, borderRadius: 10,
  boxShadow: "0 1px 4px rgba(0,0,0,0.08)", marginBottom: 16
};

export default function MyWishes() {
  const [wishes, setWishes] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", link: "" });

  const fetch = async () => {
    const res = await api.get("/wishes/my");
    setWishes(res.data);
  };

  useEffect(() => { fetch(); }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await api.post("/wishes/", form);
    setForm({ title: "", description: "", link: "" });
    fetch();
  };

  const remove = async (id) => {
    await api.delete(`/wishes/${id}`);
    fetch();
  };

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Мои желания 🎁</h2>
      <div style={sectionStyle}>
        <h3>Добавить подарок</h3>
        <form onSubmit={add} style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          <input placeholder="Название *" value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            style={{ ...inputStyle, flex: 2, minWidth: 150 }} required />
          <input placeholder="Описание" value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={{ ...inputStyle, flex: 2, minWidth: 150 }} />
          <input placeholder="Ссылка" value={form.link}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
            style={{ ...inputStyle, flex: 1, minWidth: 120 }} />
          <button type="submit" style={{
            padding: "8px 20px", background: "#4a90d9", color: "#fff",
            border: "none", borderRadius: 6, cursor: "pointer"
          }}>Добавить</button>
        </form>
      </div>

      <div style={sectionStyle}>
        <h3>Мой список</h3>
        {wishes.length === 0 ? (
          <p style={{ color: "#999", marginTop: 8 }}>Пока пусто. Добавьте желаемые подарки!</p>
        ) : (
          <ul style={{ paddingLeft: 20, marginTop: 10 }}>
            {wishes.map((w) => (
              <li key={w.id} style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 10 }}>
                <span>
                  <strong>{w.title}</strong>
                  {w.description && <span style={{ color: "#666" }}> — {w.description}</span>}
                  {w.link && (
                    <a href={w.link} target="_blank" rel="noreferrer"
                      style={{ marginLeft: 8, fontSize: 13 }}>Ссылка ↗</a>
                  )}
                </span>
                <button onClick={() => remove(w.id)} style={{
                  background: "#e74c3c", color: "#fff", border: "none",
                  borderRadius: 4, padding: "2px 10px", cursor: "pointer", fontSize: 12
                }}>✕</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}