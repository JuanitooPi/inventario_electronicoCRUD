const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',  // Si Laragon tiene contraseña, colócala aquí
    database: 'inventario_tienda'
});

connection.connect(err => {
    if (err) {
        console.error('Error conectando a MySQL:', err);
        return;
    }
    console.log("✅ Conectado a la base de datos MySQL");
});

module.exports = connection;