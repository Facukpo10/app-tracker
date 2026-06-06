require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./routes/auth');
const clienteRoutes = require('./routes/clientes');
const negociosRoutes = require('./routes/negocios');
const negocioRoutes = require('./routes/negocio');
const productoRoutes = require('./routes/productos');
const pedidoRoutes = require('./routes/pedidos');
const carritoRoutes = require('./routes/carrito');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ estado: 'ok', timestamp: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/negocios', negociosRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/negocio', negocioRoutes);
app.use('/api/carrito', carritoRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
