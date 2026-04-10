import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './pages/Auth';
import SidebarLayout from './components/SidebarLayout';
import Dashboard from './pages/Dashboard';
import Yugiho from './pages/Yugiho';

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/" replace />;
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Auth />} />
        <Route path="/dashboard" element={<ProtectedRoute><SidebarLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route index element={<Yugiho />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;