const pool = require('../db/pool');

const getAll = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM negocio ORDER BY nombre');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const negocio = await pool.query('SELECT * FROM negocio WHERE id = $1', [id]);
    if (negocio.rows.length === 0) return res.status(404).json({ error: 'Negocio no encontrado' });

    const productos = await pool.query('SELECT * FROM producto WHERE id_negocio = $1 ORDER BY nombre', [id]);

    res.json({ ...negocio.rows[0], productos: productos.rows });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { nombre, direccion, cadete, nombre_cadete } = req.body;
    const result = await pool.query(
      'INSERT INTO negocio (nombre, direccion, cadete, nombre_cadete) VALUES ($1, $2, $3, $4) RETURNING *',
      [nombre, direccion, cadete || false, nombre_cadete || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nombre, direccion, cadete, nombre_cadete } = req.body;
    const result = await pool.query(
      'UPDATE negocio SET nombre = $1, direccion = $2, cadete = $3, nombre_cadete = $4 WHERE id = $5 RETURNING *',
      [nombre, direccion, cadete, nombre_cadete, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Negocio no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM negocio WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Negocio no encontrado' });
    res.json({ mensaje: 'Negocio eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, remove };
