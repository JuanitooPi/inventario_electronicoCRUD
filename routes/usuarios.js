const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');

// Rutas públicas
router.post('/registro', usuariosController.registrarUsuario);
router.post('/login', usuariosController.iniciarSesion);

// Rutas protegidas
router.get('/usuarios', 
    usuariosController.verificarToken, 
    usuariosController.listarUsuarios
);

module.exports = router;