const connection = require('../config/db');
const path = require('path');
const fs = require('fs');

// ➕ Crear producto
exports.crearProducto = (req, res) => {
    const { nombre, precio, stock, imagen } = req.body;
    
    // Validación básica
    if (!nombre || !precio) {
        return res.status(400).json({ error: 'Nombre y precio son obligatorios' });
    }
    
    const producto = {
        nombre: nombre,
        precio: precio,
        stock: stock || 0,
        imagen: imagen || ''
    };

    const query = "INSERT INTO productos SET ?";

    connection.query(query, producto, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al crear producto' });
        }
        res.status(201).json({ 
            mensaje: 'Producto creado exitosamente', 
            id: result.insertId 
        });
    });
};

// 📖 Leer todos los productos
exports.listarProductos = (req, res) => {
    connection.query("SELECT * FROM productos ORDER BY id DESC", (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al obtener productos' });
        }
        res.json(results);
    });
};

// 📖 Leer producto por ID
exports.obtenerProductoPorId = (req, res) => {
    const id = req.params.id;

    connection.query("SELECT * FROM productos WHERE id = ?", [id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al obtener producto' });
        }
        if (result.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }
        res.json(result[0]);
    });
};

// ✏️ Actualizar producto
exports.actualizarProducto = (req, res) => {
    const id = req.params.id;
    const { nombre, precio, stock, imagen } = req.body;

    // Verificar si el producto existe
    connection.query("SELECT * FROM productos WHERE id = ?", [id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al buscar producto' });
        }
        if (result.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        const productoActualizado = {
            nombre: nombre || result[0].nombre,
            precio: precio || result[0].precio,
            stock: stock !== undefined ? stock : result[0].stock,
            imagen: imagen || result[0].imagen
        };

        connection.query(
            "UPDATE productos SET ? WHERE id = ?",
            [productoActualizado, id],
            (err, updateResult) => {
                if (err) {
                    console.error(err);
                    return res.status(500).json({ error: 'Error al actualizar producto' });
                }
                res.json({ mensaje: 'Producto actualizado exitosamente' });
            }
        );
    });
};

// ❌ Eliminar producto
exports.eliminarProducto = (req, res) => {
    const id = req.params.id;

    // Verificar si el producto existe
    connection.query("SELECT * FROM productos WHERE id = ?", [id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al buscar producto' });
        }
        if (result.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        connection.query(
            "DELETE FROM productos WHERE id = ?",
            [id],
            (err, deleteResult) => {
                if (err) {
                    console.error(err);
                    return res.status(500).json({ error: 'Error al eliminar producto' });
                }
                res.json({ mensaje: 'Producto eliminado exitosamente' });
            }
        );
    });
};