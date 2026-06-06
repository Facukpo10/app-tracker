const pool = require('../db/pool');

const getAll = async (req, res, next) => {
  try {
    const { id_negocio } = req.query;
    let query = 'SELECT p.*, n.nombre AS negocio_nombre FROM producto p JOIN negocio n ON p.id_negocio = n.id';
    const params = [];
    if (id_negocio) {
      query += ' WHERE p.id_negocio = $1';
      params.push(id_negocio);
    }
    query += ' ORDER BY p.nombre';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT p.*, n.nombre AS negocio_nombre FROM producto p JOIN negocio n ON p.id_negocio = n.id WHERE p.id = $1',
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const { id_negocio, nombre, detalle, precio } = req.body;
    const result = await pool.query(
      'INSERT INTO producto (id_negocio, nombre, detalle, precio) VALUES ($1, $2, $3, $4) RETURNING *',
      [id_negocio, nombre, detalle || null, precio]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nombre, detalle, precio } = req.body;
    const result = await pool.query(
      'UPDATE producto SET nombre = $1, detalle = $2, precio = $3 WHERE id = $4 RETURNING *',
      [nombre, detalle, precio, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM producto WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ mensaje: 'Producto eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, remove };
