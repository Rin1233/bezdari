import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css'

function App() {
  const [message, setMessage] = useState('');
  const [items, setItems] = useState([]);

  useEffect(() => {
    // Запрос к корневому эндпоинту бэкенда
    axios.get('http://localhost:8000/')
      .then(response => {
        setMessage(response.data.message);
      })
      .catch(error => {
        console.error("There was an error!", error);
        setMessage("Ошибка подключения к серверу!");
      });

    // Запрос к эндпоинту /items
    axios.get('http://localhost:8000/items')
      .then(response => {
        setItems(response.data);
      })
      .catch(error => console.error("Error fetching items:", error));
  }, []);

  return (
    <div className="App">
      <h1>React + FastAPI</h1>
      <p>Сообщение от сервера: <strong>{message}</strong></p>
      <h2>Список Items:</h2>
      <ul>
        {items.map(item => (
          <li key={item.id}>{item.title} - {item.description}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;