import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Login from "./components/Login";
import Register from "./components/Register";
import UserList from "./components/UserList";
import FriendCard from "./components/FriendCard";
import MyWishes from "./components/MyWishes";
import Groups from "./components/Groups";
import Notifications from "./components/Notifications";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <div style={{ padding: 40, textAlign: "center" }}>Загрузка...</div>;

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  return (
    <>
      <Navbar />
      <div style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
        <Routes>
          <Route path="/" element={<UserList />} />
          <Route path="/user/:id" element={<FriendCard />} />
          <Route path="/my-wishes" element={<MyWishes />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </>
  );
}