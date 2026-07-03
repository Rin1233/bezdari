import React, { useEffect, useState } from "react";
import api from "../api";

const sectionStyle = {
  background: "#fff", padding: 20, borderRadius: 10,
  boxShadow: "0 1px 4px rgba(0,0,0,0.08)", marginBottom: 16
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  const fetch = async () => {
    const res = await api.get("/notifications/");
    setNotifications(res.data);
  };

  useEffect(() => { fetch(); }, []);

  const markAllRead = async () => {
    await api.post("/notifications/read-all");
    fetch();
  };

  const markRead = async (id) => {
    await api.post(`/notifications/${id}/read`);
    fetch();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2>Уведомления 🔔</h2>
        <button onClick={markAllRead} style={{
          padding: "6px 14px", background: "#4a90d9", color: "#fff",
          border: "none", borderRadius: 6, cursor: "pointer"
        }}>Прочитать все</button>
      </div>

      {notifications.length === 0 ? (
        <p style={{ color: "#999" }}>Уведомлений пока нет. Подпишитесь на друзей или группы!</p>
      ) : (
        notifications.map((n) => (
          <div key={n.id} style={{
            ...sectionStyle,
            background: n.is_read ? "#f9f9f9" : "#fffbe6",
            borderLeft: n.is_read ? "none" : "4px solid #f39c12",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
              <div>
                <p>{n.text}</p>
                <p style={{ fontSize: 12, color: "#999", marginTop: 4 }}>
                  {new Date(n.created_at).toLocaleString("ru-RU")}
                </p>
              </div>
              {!n.is_read && (
                <button onClick={() => markRead(n.id)} style={{
                  background: "none", border: "1px solid #ccc", borderRadius: 4,
                  padding: "4px 10px", cursor: "pointer", fontSize: 12
                }}>✓</button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}