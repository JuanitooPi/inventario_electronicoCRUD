const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const port = 3000;

// Importar rutas
const productosRoutes = require('./routes/productos');

// Usar rutas
app.use('/api', productosRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.send('API de Inventario funcionando correctamente');
});

app.listen(port, () => {
    console.log(`Servidor ejecutándose en http://localhost:${port}`);
});