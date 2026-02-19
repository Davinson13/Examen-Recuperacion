import React from 'react';
import { useNavigate } from 'react-router-dom';

const UsersTable: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow p-8">
        <div className="flex justify-between mb-6">
          <h2 className="text-2xl font-bold">Gestión de Usuarios</h2>
          <button onClick={() => { localStorage.removeItem('token'); navigate('/'); }} className="text-red-500 font-bold hover:underline">Salir</button>
        </div>
        
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 text-gray-700">
              <th className="p-4 rounded-tl-xl">ID</th>
              <th className="p-4">Nombre</th>
              <th className="p-4">Email</th>
              <th className="p-4 rounded-tr-xl">Rol</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="p-4 text-gray-500">1</td>
              <td className="p-4 font-medium">Davinson</td>
              <td className="p-4">davinson@uce.edu.ec</td>
              <td className="p-4"><span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">Admin</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UsersTable;