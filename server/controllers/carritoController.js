const pool = require('../db/pool');

const getCarrito = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT ci.id_producto, ci.cantidad, p.nombre, p.precio, p.detalle
       FROM carrito_item ci
       JOIN producto p ON ci.id_producto = p.id
       WHERE ci.id_cliente = $1
       ORDER BY p.nombre`,
      [req.cliente.id]
    );
    const items = result.rows.map((item) => ({
      ...item,
      precio: parseFloat(item.precio),
      subtotal: parseFloat(item.precio) * item.cantidad,
    }));
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    res.json({ items, total });
  } catch (error) {
    next(error);
  }
};

const addOrUpdateItem = async (req, res, next) => {
  try {
    const { id_producto, cantidad } = req.body;
    if (!id_producto || !cantidad || cantidad < 1) {
      return res.status(400).json({ error: 'id_producto y cantidad (>=1) son requeridos' });
    }
    const prod = await pool.query('SELECT id FROM producto WHERE id = $1', [id_producto]);
    if (prod.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    await pool.query(
      `INSERT INTO carrito_item (id_cliente, id_producto, cantidad)
       VALUES ($1, $2, $3)
       ON CONFLICT (id_cliente, id_producto)
       DO UPDATE SET cantidad = $3`,
      [req.cliente.id, id_producto, cantidad]
    );
    res.json({ mensaje: 'Producto agregado al carrito' });
  } catch (error) {
    next(error);
  }
};

const removeItem = async (req, res, next) => {
  try {
    const { id_producto } = req.params;
    await pool.query(
      'DELETE FROM carrito_item WHERE id_cliente = $1 AND id_producto = $2',
      [req.cliente.id, id_producto]
    );
    res.json({ mensaje: 'Producto eliminado del carrito' });
  } catch (error) {
    next(error);
  }
};

const clearCarrito = async (req, res, next) => {
  try {
    await pool.query('DELETE FROM carrito_item WHERE id_cliente = $1', [req.cliente.id]);
    res.json({ mensaje: 'Carrito vaciado' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCarrito, addOrUpdateItem, removeItem, clearCarrito };
