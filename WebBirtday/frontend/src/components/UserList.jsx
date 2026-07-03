import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const cardStyle = {
  background: "#fff", padding: 16, borderRadius: 10, marginBottom: 12,
  boxShadow: "0 1px 4px rgba(0,0,0,0.08)", display: "flex",
  justifyContent: "space-between", alignItems: "center"
};

export default function UserList() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get("/users/").then((r) => setUsers(r.data));
  }, []);

  const daysUntilBirthday = (bday) => {
    const today = new Date();
    const bd = new Date(bday);
    const next = new Date(today.getFullYear(), bd.getMonth(), bd.getDate());
    if (next < today) next.setFullYear(today.getFullYear() + 1);
    return Math.ceil((next - today) / (1000 * 60 * 60 * 24));
  };

  const sorted = [...users]
    .filter((u) => u.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => daysUntilBirthday(a.birthday) - daysUntilBirthday(b.birthday));

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Пользователи</h2>
      <input
        placeholder="Поиск по имени..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "100%", padding: 10, marginBottom: 16,
          border: "1px solid #ccc", borderRadius: 6, fontSize: 15
        }}
      />
      {sorted.map((u) => {
        const days = daysUntilBirthday(u.birthday);
        return (
          <div key={u.id} style={cardStyle}>
            <div>
              <Link to={`/user/${u.id}`} style={{ fontSize: 17, fontWeight: 600 }}>
                {u.name}
              </Link>
              {u.id === me.id && <span style={{ color: "#999", marginLeft: 8 }}>(вы)</span>}
              <div style={{ color: "#666", fontSize: 14, marginTop: 4 }}>
                🎂 {new Date(u.birthday).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}
              </div>
            </div>
            <div style={{
              background: days <= 7 ? "#fff3cd" : days <= 30 ? "#d4edda" : "#e9ecef",
              padding: "6px 14px", borderRadius: 20, fontWeight: 600, fontSize: 14
            }}>
              {days === 0 ? "🎉 Сегодня!" : `через ${days} дн.`}
            </div>
          </div>
        );
      })}
    </div>
  );
}