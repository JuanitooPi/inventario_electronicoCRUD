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
app.use(express.static('public'));  // 👈 Agrega esta línea

const port = 3000;

// Importar rutas
const productosRoutes = require('./routes/productos');

// Usar rutas
app.use('/api', productosRoutes);

// Ruta de prueba (opcional, ya que index.html se servirá automáticamente)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
    console.log(`Servidor ejecutándose en http://localhost:${port}`);
});