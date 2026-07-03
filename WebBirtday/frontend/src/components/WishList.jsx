import React, { useEffect, useState } from "react";
import api from "../api";

export default function WishList({ userId }) {
  const [wishes, setWishes] = useState([]);

  useEffect(() => {
    api.get(`/wishes/user/${userId}`).then((r) => setWishes(r.data));
  }, [userId]);

  if (wishes.length === 0) return <p style={{ color: "#999" }}>Список пока пуст</p>;

  return (
    <ul style={{ paddingLeft: 20, marginTop: 10 }}>
      {wishes.map((w) => (
        <li key={w.id} style={{ marginBottom: 8 }}>
          <strong>{w.title}</strong>
          {w.description && <span style={{ color: "#666" }}> — {w.description}</span>}
          {w.link && (
            <a href={w.link} target="_blank" rel="noreferrer"
              style={{ marginLeft: 8, fontSize: 13 }}>Ссылка ↗</a>
          )}
        </li>
      ))}
    </ul>
  );
}