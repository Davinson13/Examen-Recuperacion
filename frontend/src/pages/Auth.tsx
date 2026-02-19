import React, { useState, FormEvent, ChangeEvent } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Auth: React.FC = () => {
    const [isLogin, setIsLogin] = useState<boolean>(true);
    const [form, setForm] = useState({ email: '', password: '', name: '' });
    const navigate = useNavigate();

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const endpoint = isLogin ? 'login' : 'register';
        try {
            const payload = isLogin 
                ? { email: form.email, password: form.password }
                : { email: form.email, password: form.password, name: form.name };
            
            const res = await axios.post(`http://localhost:3000/api/${endpoint}`, payload);
            if (isLogin) {
                localStorage.setItem('token', res.data.token);
                alert(`Bienvenido ${res.data.user.name}`);
                navigate('/dashboard');
            } else {
                alert("Registro exitoso");
                setIsLogin(true);
            }
        } catch (err) {
            alert("Error en la conexión con el servidor");
        }
    };

    const handleGoogleSuccess = async (credentialResponse: any) => {
        try {
            const res = await axios.post('http://localhost:3000/api/auth/google', {
                credential: credentialResponse.credential
            });
            localStorage.setItem('token', res.data.token);
            alert(`¡Bienvenido ${res.data.user.name} (vía Google)!`);
            navigate('/dashboard');
        } catch (error) {
            alert("Error iniciando sesión con Google");
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md">
                <h2 className="text-3xl font-black text-blue-600 mb-6 text-center">
                    {isLogin ? 'Login' : 'Registro'}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <input name="name" type="text" placeholder="Nombre" className="w-full p-4 bg-gray-100 rounded-xl outline-none" onChange={handleChange} />
                    )}
                    <input name="email" type="email" placeholder="Email" className="w-full p-4 bg-gray-100 rounded-xl outline-none" onChange={handleChange} />
                    <input name="password" type="password" placeholder="Password" className="w-full p-4 bg-gray-100 rounded-xl outline-none" onChange={handleChange} />
                    <button type="submit" className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition">
                        {isLogin ? 'Entrar' : 'Registrarse'}
                    </button>
                </form>
                <button onClick={() => setIsLogin(!isLogin)} className="w-full mt-4 text-gray-500 text-sm hover:underline">
                    {isLogin ? '¿No tienes cuenta? Crea una' : '¿Ya tienes cuenta? Login'}
                </button>
            </div>
        </div>
    );
};

export default Auth;