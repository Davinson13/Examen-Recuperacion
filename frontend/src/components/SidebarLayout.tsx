import React from 'react';
import { Link, useNavigate, Outlet } from 'react-router-dom';

const SidebarLayout: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* SIDEBAR */}
      <div className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 text-center border-b border-slate-700">
          <h2 className="text-2xl font-black text-blue-400">UCE System</h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/dashboard" className="block p-3 rounded-xl hover:bg-slate-800 transition">Usuarios</Link>
          <Link to="/dashboard/yugiho" className="block p-3 rounded-xl hover:bg-slate-800 transition">Yugiho</Link>

        </nav>
        <div className="p-4 border-t border-slate-700">
          <button onClick={handleLogout} className="w-full bg-red-500 hover:bg-red-600 p-3 rounded-xl font-bold transition">
            Salir
          </button>
        </div>
      </div>
      <div className="flex-1 p-8 overflow-y-auto">
        <Outlet /> 
      </div>
    </div>
  );
};

export default SidebarLayout;