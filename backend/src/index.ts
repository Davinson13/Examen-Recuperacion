const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


const prisma = new PrismaClient();
const app = express();
const SECRET = "RECUPERACION";

app.use(express.json());
app.use(cors());


app.post('/api/register', async (req: any, res: any) => {
    const { email, password, name } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: { email, name, password: hashedPassword }
        });
        res.status(201).json({ message: "Usuario creado", id: user.id });
    } catch (error: any) {
        console.error('Register error:', error.message);
        if (error.code === 'P2002') {
            res.status(400).json({ error: "Email ya registrado" });
        } else {
            res.status(500).json({ error: "Error al registrar usuario" });
        }
    }
});


app.post('/api/login', async (req: any, res: any) => {
    const { email, password } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { email } });

        if (user && await bcrypt.compare(password, user.password)) {
            const token = jwt.sign({ userId: user.id }, SECRET, { expiresIn: '1h' });
            res.json({ token, user: { name: user.name, email: user.email } });
        } else {
            res.status(401).json({ error: "Credenciales incorrectas" });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: "Error al iniciar sesión" });
    }
});



const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; 

    if (!token) return res.status(401).json({ error: "Acceso denegado. No hay token." });

    jwt.verify(token, SECRET, (err: any, user: any) => {
        if (err) return res.status(403).json({ error: "Token inválido o expirado." });
        req.user = user;
        next();
    });
};

app.get('/api/users', authenticateToken, async (req: any, res: any) => {
    try {
        const users = await prisma.user.findMany({
            select: { 
                id: true, 
                name: true, 
                email: true,
                roleId: true,
                role: {
                    select: {
                        id: true,
                        name: true,
                        permissions: {
                            select: { id: true, name: true }
                        }
                    }
                }
            }
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: "Error al buscar usuarios" });
    }
});

app.put('/api/users/:id', authenticateToken, async (req: any, res: any) => {
    const { name, email } = req.body;
    try {
        const user = await prisma.user.update({
            where: { id: req.params.id },
            data: { name, email }
        });
        res.json(user);
    } catch (error) {
        res.status(400).json({ error: "Error al actualizar el usuario" });
    }
});


app.delete('/api/users/:id', authenticateToken, async (req: any, res: any) => {
    try {
        await prisma.user.delete({
            where: { id: req.params.id }
        });
        res.json({ message: "Usuario eliminado correctamente" });
    } catch (error) {
        res.status(400).json({ error: "Error al eliminar el usuario" });
    }
});

app.get('/api/roles', authenticateToken, async (req: any, res: any) => {
    try {
        const roles = await prisma.role.findMany({
            select: {
                id: true,
                name: true,
                permissions: {
                    select: { id: true, name: true }
                }
            }
        });
        res.json(roles);
    } catch (error) {
        res.status(500).json({ error: "Error al buscar roles" });
    }
});

app.put('/api/users/:id/role', authenticateToken, async (req: any, res: any) => {
    const { roleId } = req.body;
    try {
        const user = await prisma.user.update({
            where: { id: req.params.id },
            data: { roleId }
        });
        res.json(user);
    } catch (error) {
        res.status(400).json({ error: "Error al actualizar el rol del usuario" });
    }
});

app.listen(3000, '0.0.0.0', () => console.log('🚀 Server listo en puerto 3000'));