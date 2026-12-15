import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import useStore from './store/useStore';

// Проверяем авторизацию и загружаем объекты
useStore.getState().checkAuth();
useStore.getState().loadProperties();

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);