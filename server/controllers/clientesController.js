const pool = require('../db/pool');

const getAll = async (req, res, next) => {
  try {
    const result = await pool.query('SELECT id, usuario, nombre, direccion FROM cliente ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT id, usuario, nombre, direccion FROM cliente WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (parseInt(id) !== req.cliente.id) return res.status(403).json({ error: 'No puedes modificar otro cliente' });
    const { nombre, direccion } = req.body;
    const result = await pool.query(
      'UPDATE cliente SET nombre = $1, direccion = $2 WHERE id = $3 RETURNING id, usuario, nombre, direccion',
      [nombre, direccion, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (parseInt(id) !== req.cliente.id) return res.status(403).json({ error: 'No puedes eliminar otro cliente' });
    const result = await pool.query('DELETE FROM cliente WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json({ mensaje: 'Cliente eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, update, remove };
