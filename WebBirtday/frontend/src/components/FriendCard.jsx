import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import Chat from "./Chat";
import WishList from "./WishList";

const sectionStyle = {
  background: "#fff", padding: 20, borderRadius: 10,
  boxShadow: "0 1px 4px rgba(0,0,0,0.08)", marginBottom: 16
};

export default function FriendCard() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const [friend, setFriend] = useState(null);

  const fetchFriend = async () => {
    const res = await api.get(`/users/${id}`);
    setFriend(res.data);
  };

  useEffect(() => { fetchFriend(); }, [id]);

  if (!friend) return <p>Загрузка...</p>;

  const isMe = friend.id === me.id;

  const toggleSubscribe = async () => {
    if (friend.is_subscribed) {
      await api.delete(`/subscribe/user/${friend.id}`);
    } else {
      await api.post(`/subscribe/user/${friend.id}`);
    }
    fetchFriend();
  };

  return (
    <div>
      <div style={sectionStyle}>
        <h2>{friend.name} {isMe && <span style={{ color: "#999" }}>(вы)</span>}</h2>
        <p style={{ marginTop: 8, fontSize: 16 }}>
          🎂 Дата рождения: <strong>
            {new Date(friend.birthday).toLocaleDateString("ru-RU", {
              day: "numeric", month: "long", year: "numeric"
            })}
          </strong>
        </p>
        {friend.groups.length > 0 && (
          <p style={{ marginTop: 8 }}>
            Группы: {friend.groups.map((g) => (
              <span key={g.id} style={{
                background: "#e9ecef", padding: "2px 10px", borderRadius: 12,
                marginRight: 6, fontSize: 14
              }}>{g.name}</span>
            ))}
          </p>
        )}
        {!isMe && (
          <button onClick={toggleSubscribe} style={{
            marginTop: 12, padding: "8px 20px",
            background: friend.is_subscribed ? "#e74c3c" : "#27ae60",
            color: "#fff", border: "none", borderRadius: 6, cursor: "pointer"
          }}>
            {friend.is_subscribed ? "Отписаться от уведомлений" : "Подписаться на уведомления"}
          </button>
        )}
      </div>

      <div style={sectionStyle}>
        <h3>🎁 Список желаемых подарков</h3>
        <WishList userId={friend.id} />
      </div>

      {!isMe && (
        <div style={sectionStyle}>
          <h3>💬 Чат — обсуждение подарка</h3>
          <p style={{ fontSize: 13, color: "#999", marginBottom: 10 }}>
            {friend.name} не видит этот чат
          </p>
          <Chat friendId={friend.id} />
        </div>
      )}
    </div>
  );
}