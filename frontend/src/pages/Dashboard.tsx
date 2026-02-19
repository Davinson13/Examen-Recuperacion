import React, { useEffect, useState, FormEvent } from 'react';
import axios from 'axios';

interface Role {
  id: string;
  name: string;
  permissions: { id: string; name: string }[];
}

interface User {
  id: string;
  name: string;
  email: string;
  roleId: string | null;
  role: Role | null;
}

const Dashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [form, setForm] = useState({ id: '', name: '', email: '', password: '' });

  const token = localStorage.getItem('token');

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (error) {
      console.error("Error al cargar usuarios");
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/roles', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRoles(res.data);
    } catch (error) {
      console.error("Error al cargar roles");
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("¿Estás seguro de eliminar este usuario?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Usuario eliminado");
      fetchUsers();
    } catch (error) {
      alert("Error al eliminar");
    }
  };

  const handleUpdateRole = async () => {
    try {
      await axios.put(
        `http://localhost:3000/api/users/${selectedUserId}/role`,
        { roleId: selectedRoleId ? parseInt(selectedRoleId) : null },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Rol actualizado");
      setShowRoleModal(false);
      fetchUsers();
    } catch (error) {
      alert("Error al actualizar el rol");
    }
  };

  const openRoleModal = (user: User) => {
    setSelectedUserId(user.id);
    setSelectedRoleId(user.roleId ? user.roleId.toString() : '');
    setShowRoleModal(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await axios.put(`http://localhost:3000/api/users/${form.id}`, 
          { name: form.name, email: form.email },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert("Usuario actualizado");
      } else {
        await axios.post('http://localhost:3000/api/register', {
          name: form.name, email: form.email, password: form.password
        });
        alert("Usuario creado");
      }
      setShowModal(false);
      fetchUsers();
    } catch (error) {
      alert("Error al guardar el usuario");
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setForm({ id: '', name: '', email: '', password: '' });
    setShowModal(true);
  };

  const openEditModal = (user: User) => {
    setIsEditing(true);
    setForm({ id: user.id, name: user.name, email: user.email, password: '' });
    setShowModal(true);
  };

  return (
    <div className="bg-white rounded-3xl shadow-lg p-8 relative">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h1 className="text-3xl font-black text-blue-600">Gestión de Usuarios</h1>
        <button onClick={openCreateModal} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-xl transition">
          + Nuevo Usuario
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-800 text-white">
              <th className="p-4 rounded-tl-xl">Nombre</th>
              <th className="p-4">Email</th>
              <th className="p-4">Rol</th>
              <th className="p-4">Permisos</th>
              <th className="p-4 rounded-tr-xl text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b hover:bg-slate-50 transition">
                <td className="p-4 font-bold text-gray-800">{user.name}</td>
                <td className="p-4 text-gray-600">{user.email}</td>
                <td className="p-4">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                    {user.role?.name || 'Sin rol'}
                  </span>
                </td>
                <td className="p-4 text-sm text-gray-600">
                  {user.role?.permissions.length ? (
                    <div className="flex flex-wrap gap-1">
                      {user.role.permissions.map((perm) => (
                        <span key={perm.id} className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                          {perm.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="p-4 flex justify-center gap-2">
                  <button onClick={() => openEditModal(user)} className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 font-semibold text-sm">
                    Editar
                  </button>
                  <button onClick={() => openRoleModal(user)} className="bg-purple-100 text-purple-700 px-4 py-2 rounded-lg hover:bg-purple-200 font-semibold text-sm">
                    Rol
                  </button>
                  <button onClick={() => handleDelete(user.id)} className="bg-red-100 text-red-700 px-4 py-2 rounded-lg hover:bg-red-200 font-semibold text-sm">
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-gray-400">No hay usuarios</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-12 mb-8">
        <h2 className="text-2xl font-black text-blue-600 mb-6">Roles Disponibles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {roles.map(role => (
            <div key={role.id} className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 rounded-2xl p-6 hover:shadow-lg transition">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">
                  {role.name.charAt(0)}
                </div>
                <h3 className="text-xl font-bold text-gray-800">{role.name}</h3>
              </div>
              <div className="bg-white rounded-xl p-4">
                <p className="text-sm font-semibold text-gray-600 mb-3">Permisos:</p>
                {role.permissions.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {role.permissions.map(perm => (
                      <span key={perm.id} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                        {perm.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-400 text-sm">Sin permisos asignados</span>
                )}
              </div>
            </div>
          ))}
          {roles.length === 0 && (
            <div className="col-span-2 text-center py-8 text-gray-400">
              No hay roles disponibles
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">{isEditing ? 'Editar Usuario' : 'Crear Usuario'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input 
                type="text" placeholder="Nombre completo" required
                className="w-full p-3 bg-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                value={form.name} onChange={e => setForm({...form, name: e.target.value})}
              />
              <input 
                type="email" placeholder="Correo electrónico" required
                className="w-full p-3 bg-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})}
              />
              {!isEditing && (
                <input 
                  type="password" placeholder="Contraseña" required
                  className="w-full p-3 bg-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                />
              )}
              <div className="flex gap-4 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300">
                  Cancelar
                </button>
                <button type="submit" className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRoleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">Asignar Rol</h2>
            <div className="space-y-4">
              <select 
                value={selectedRoleId}
                onChange={e => setSelectedRoleId(e.target.value)}
                className="w-full p-3 bg-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Sin rol</option>
                {roles.map(role => (
                  <option key={role.id} value={role.id.toString()}>
                    {role.name}
                  </option>
                ))}
              </select>
              
              {selectedRoleId && roles.find(r => r.id.toString() === selectedRoleId) && (
                <div className="bg-gray-100 p-4 rounded-xl">
                  <p className="font-semibold text-sm text-gray-700 mb-2">Permisos:</p>
                  <div className="flex flex-wrap gap-2">
                    {roles.find(r => r.id.toString() === selectedRoleId)?.permissions.map(perm => (
                      <span key={perm.id} className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-semibold">
                        {perm.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4 mt-6">
                <button type="button" onClick={() => setShowRoleModal(false)} className="flex-1 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300">
                  Cancelar
                </button>
                <button type="button" onClick={handleUpdateRole} className="flex-1 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700">
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;


