import React, { useEffect, useState, useRef } from "react";
import api from "../api";

export default function Chat({ friendId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const bottomRef = useRef(null);

  const fetchMessages = async () => {
    try {
      const res = await api.get(`/chat/${friendId}`);
      setMessages(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // polling каждые 5 сек
    return () => clearInterval(interval);
  }, [friendId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await api.post(`/chat/${friendId}`, { text });
    setText("");
    fetchMessages();
  };

  return (
    <div>
      <div style={{
        maxHeight: 350, overflowY: "auto", border: "1px solid #e0e0e0",
        borderRadius: 8, padding: 12, marginBottom: 10, background: "#fafafa"
      }}>
        {messages.length === 0 ? (
          <p style={{ color: "#999", textAlign: "center" }}>Начните обсуждение подарка!</p>
        ) : (
          messages.map((m) => (
            <div key={m.id} style={{ marginBottom: 10 }}>
              <span style={{ fontWeight: 600, color: "#4a90d9" }}>{m.author_name}</span>
              <span style={{ fontSize: 12, color: "#999", marginLeft: 8 }}>
                {new Date(m.created_at).toLocaleString("ru-RU")}
              </span>
              <p style={{ marginTop: 2 }}>{m.text}</p>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={send} style={{ display: "flex", gap: 8 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Написать сообщение..."
          style={{
            flex: 1, padding: 10, border: "1px solid #ccc",
            borderRadius: 6, fontSize: 14
          }}
        />
        <button type="submit" style={{
          padding: "10px 20px", background: "#4a90d9", color: "#fff",
          border: "none", borderRadius: 6, cursor: "pointer"
        }}>Отправить</button>
      </form>
    </div>
  );
}