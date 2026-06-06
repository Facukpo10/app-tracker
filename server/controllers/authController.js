const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const { validationResult } = require('express-validator');

const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { usuario, contrasenia, nombre, direccion } = req.body;

    const exist = await pool.query('SELECT id FROM cliente WHERE usuario = $1', [usuario]);
    if (exist.rows.length > 0) return res.status(400).json({ error: 'El usuario ya existe' });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(contrasenia, salt);

    const result = await pool.query(
      'INSERT INTO cliente (usuario, contrasenia, nombre, direccion) VALUES ($1, $2, $3, $4) RETURNING id, usuario, nombre',
      [usuario, hash, nombre, direccion]
    );
    const cliente = result.rows[0];

    const token = jwt.sign(
      { id: cliente.id, usuario: cliente.usuario, nombre: cliente.nombre },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({ token, cliente: { id: cliente.id, usuario: cliente.usuario, nombre: cliente.nombre } });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { usuario, contrasenia } = req.body;

    const result = await pool.query('SELECT id, usuario, contrasenia, nombre FROM cliente WHERE usuario = $1', [usuario]);
    if (result.rows.length === 0) return res.status(400).json({ error: 'Usuario o contraseña incorrectos' });

    const cliente = result.rows[0];
    const match = await bcrypt.compare(contrasenia, cliente.contrasenia);
    if (!match) return res.status(400).json({ error: 'Usuario o contraseña incorrectos' });

    const token = jwt.sign(
      { id: cliente.id, usuario: cliente.usuario, nombre: cliente.nombre },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({ token, cliente: { id: cliente.id, usuario: cliente.usuario, nombre: cliente.nombre } });
  } catch (error) {
    next(error);
  }
};

const perfil = async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, usuario, nombre, direccion FROM cliente WHERE id = $1',
      [req.cliente.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, perfil };
