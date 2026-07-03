import React, { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const sectionStyle = {
  background: "#fff", padding: 20, borderRadius: 10,
  boxShadow: "0 1px 4px rgba(0,0,0,0.08)", marginBottom: 16
};
const btnStyle = (bg) => ({
  padding: "6px 14px", background: bg, color: "#fff",
  border: "none", borderRadius: 6, cursor: "pointer", fontSize: 13, marginRight: 6
});

export default function Groups() {
  const { user: me } = useAuth();
  const [groups, setGroups] = useState([]);
  const [subs, setSubs] = useState([]);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");

  const fetchGroups = async () => {
    const res = await api.get("/groups/");
    setGroups(res.data);
  };
  const fetchSubs = async () => {
    const res = await api.get("/subscribe/my");
    setSubs(res.data.groups.map((g) => g.id));
  };

  useEffect(() => { fetchGroups(); fetchSubs(); }, []);

  const create = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.post("/groups/", { name, description: desc });
    setName(""); setDesc("");
    fetchGroups();
  };

  const join = async (id) => { await api.post(`/groups/${id}/join`); fetchGroups(); };
  const leave = async (id) => { await api.post(`/groups/${id}/leave`); fetchGroups(); };
  const subGroup = async (id) => { await api.post(`/subscribe/group/${id}`); fetchSubs(); };
  const unsubGroup = async (id) => { await api.delete(`/subscribe/group/${id}`); fetchSubs(); };

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Группы</h2>

      <div style={sectionStyle}>
        <h3>Создать группу</h3>
        <form onSubmit={create} style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          <input placeholder="Название *" value={name} onChange={(e) => setName(e.target.value)}
            style={{ padding: 8, border: "1px solid #ccc", borderRadius: 6, flex: 1 }} required />
          <input placeholder="Описание" value={desc} onChange={(e) => setDesc(e.target.value)}
            style={{ padding: 8, border: "1px solid #ccc", borderRadius: 6, flex: 1 }} />
          <button type="submit" style={btnStyle("#4a90d9")}>Создать</button>
        </form>
      </div>

      {groups.map((g) => {
        const isMember = g.members.some((m) => m.id === me.id);
        const isSub = subs.includes(g.id);
        return (
          <div key={g.id} style={sectionStyle}>
            <h3>{g.name}</h3>
            {g.description && <p style={{ color: "#666", marginTop: 4 }}>{g.description}</p>}
            <p style={{ marginTop: 6, fontSize: 14 }}>
              Участники: {g.members.map((m) => m.name).join(", ") || "—"}
            </p>
            <div style={{ marginTop: 10 }}>
              {isMember ? (
                <button onClick={() => leave(g.id)} style={btnStyle("#e74c3c")}>Покинуть</button>
              ) : (
                <button onClick={() => join(g.id)} style={btnStyle("#27ae60")}>Вступить</button>
              )}
              {isSub ? (
                <button onClick={() => unsubGroup(g.id)} style={btnStyle("#95a5a6")}>
                  Отписаться от уведомлений
                </button>
              ) : (
                <button onClick={() => subGroup(g.id)} style={btnStyle("#f39c12")}>
                  🔔 Подписаться на уведомления
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}