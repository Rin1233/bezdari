import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api";

const navStyle = {
  background: "#4a90d9",
  padding: "12px 24px",
  display: "flex",
  alignItems: "center",
  gap: 20,
  color: "#fff",
  flexWrap: "wrap",
};

const linkStyle = { color: "#fff", fontWeight: 500 };

export default function Navbar() {
  const { user, logout } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await api.get("/notifications/");
        setUnread(res.data.filter((n) => !n.is_read).length);
      } catch {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <nav style={navStyle}>
      <Link to="/" style={{ ...linkStyle, fontSize: 18 }}>
        🎂 Birthday Organizer
      </Link>
      <Link to="/" style={linkStyle}>Пользователи</Link>
      <Link to="/groups" style={linkStyle}>Группы</Link>
      <Link to="/my-wishes" style={linkStyle}>Мои желания</Link>
      <Link to="/notifications" style={linkStyle}>
        Уведомления {unread > 0 && <span style={{
          background: "#e74c3c", borderRadius: "50%", padding: "2px 7px",
          fontSize: 12, marginLeft: 4
        }}>{unread}</span>}
      </Link>
      <span style={{ marginLeft: "auto" }}>
        {user.name} |{" "}
        <button onClick={logout} style={{
          background: "none", border: "1px solid #fff", color: "#fff",
          borderRadius: 4, padding: "4px 10px", cursor: "pointer"
        }}>Выйти</button>
      </span>
    </nav>
  );
}