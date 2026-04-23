const connection = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Registrar nuevo usuario
exports.registrarUsuario = async (req, res) => {
    const { nombre, email, password, rol = 'usuario' } = req.body;

    // Validaciones
    if (!nombre || !email || !password) {
        return res.status(400).json({ 
            error: 'Todos los campos son obligatorios' 
        });
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ 
            error: 'Email no válido' 
        });
    }

    // Validar contraseña (mínimo 6 caracteres)
    if (password.length < 6) {
        return res.status(400).json({ 
            error: 'La contraseña debe tener al menos 6 caracteres' 
        });
    }

    try {
        // Verificar si el email ya existe
        connection.query(
            "SELECT id FROM usuarios WHERE email = ?",
            [email],
            async (err, results) => {
                if (err) {
                    console.error(err);
                    return res.status(500).json({ error: 'Error del servidor' });
                }

                if (results.length > 0) {
                    return res.status(400).json({ 
                        error: 'El email ya está registrado' 
                    });
                }

                // Encriptar contraseña
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(password, salt);

                // Insertar usuario
                const usuario = {
                    nombre,
                    email,
                    password: hashedPassword,
                    rol
                };

                connection.query(
                    "INSERT INTO usuarios SET ?",
                    usuario,
                    (err, result) => {
                        if (err) {
                            console.error(err);
                            return res.status(500).json({ error: 'Error al crear usuario' });
                        }

                        // Crear token
                        const token = jwt.sign(
                            { 
                                id: result.insertId, 
                                email: email, 
                                rol: rol 
                            },
                            process.env.JWT_SECRET,
                            { expiresIn: process.env.JWT_EXPIRE }
                        );

                        res.status(201).json({
                            mensaje: 'Usuario registrado exitosamente',
                            token,
                            usuario: {
                                id: result.insertId,
                                nombre,
                                email,
                                rol
                            }
                        });
                    }
                );
            }
        );
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error del servidor' });
    }
};

// Iniciar sesión
exports.iniciarSesion = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ 
            error: 'Email y contraseña son obligatorios' 
        });
    }

    // Buscar usuario por email
    connection.query(
        "SELECT * FROM usuarios WHERE email = ?",
        [email],
        async (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Error del servidor' });
            }

            if (results.length === 0) {
                return res.status(401).json({ 
                    error: 'Email o contraseña incorrectos' 
                });
            }

            const usuario = results[0];

            // Verificar contraseña (si es admin usa texto plano, si no usa bcrypt)
            let passwordValida = false;
            
            // Para usuarios existentes con contraseña sin encriptar
            if (usuario.password === password) {
                passwordValida = true;
                // Opcional: actualizar a versión encriptada
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(password, salt);
                connection.query(
                    "UPDATE usuarios SET password = ? WHERE id = ?",
                    [hashedPassword, usuario.id]
                );
            } else {
                // Verificar con bcrypt
                passwordValida = await bcrypt.compare(password, usuario.password);
            }

            if (!passwordValida) {
                return res.status(401).json({ 
                    error: 'Email o contraseña incorrectos' 
                });
            }

            // Crear token JWT
            const token = jwt.sign(
                { 
                    id: usuario.id, 
                    email: usuario.email, 
                    rol: usuario.rol 
                },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRE }
            );

            res.json({
                mensaje: 'Inicio de sesión exitoso',
                token,
                usuario: {
                    id: usuario.id,
                    nombre: usuario.nombre,
                    email: usuario.email,
                    rol: usuario.rol
                }
            });
        }
    );
};

// Obtener todos los usuarios (solo admin)
exports.listarUsuarios = (req, res) => {
    // Verificar si es admin
    if (req.usuario.rol !== 'admin') {
        return res.status(403).json({ 
            error: 'Acceso denegado. Se requieren permisos de administrador' 
        });
    }

    connection.query(
        "SELECT id, nombre, email, rol, created_at FROM usuarios ORDER BY id DESC",
        (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Error del servidor' });
            }
            res.json(results);
        }
    );
};

// Middleware para verificar token
exports.verificarToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ 
            error: 'Acceso denegado. Token no proporcionado' 
        });
    }

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = verified;
        next();
    } catch (error) {
        res.status(401).json({ 
            error: 'Token inválido o expirado' 
        });
    }
};