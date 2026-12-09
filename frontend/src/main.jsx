import React from 'react';import{createRoot}from'react-dom/client';import'bootstrap/dist/css/bootstrap.min.css';import'./style.css';import App from'./App';import{AuthProvider}from'./Auth';
createRoot(document.getElementById('root')).render(<AuthProvider><App/></AuthProvider>);
