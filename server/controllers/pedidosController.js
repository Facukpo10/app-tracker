const pool = require('../db/pool');

const getAll = async (req, res, next) => {
  try {
    const { estado } = req.query;
    let query = `
      SELECT p.*, c.nombre AS cliente_nombre, n.nombre AS negocio_nombre
      FROM pedido p
      JOIN cliente c ON p.id_cliente = c.id
      JOIN negocio n ON p.id_negocio = n.id
      WHERE p.id_cliente = $1
    `;
    const params = [req.cliente.id];
    if (estado) {
      query += ' AND p.estado = $2';
      params.push(estado);
    }
    query += ' ORDER BY p.fecha_pedido DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pedido = await pool.query(
      `SELECT p.*, c.nombre AS cliente_nombre, n.nombre AS negocio_nombre
       FROM pedido p
       JOIN cliente c ON p.id_cliente = c.id
       JOIN negocio n ON p.id_negocio = n.id
       WHERE p.id = $1 AND p.id_cliente = $2`,
      [id, req.cliente.id]
    );
    if (pedido.rows.length === 0) return res.status(404).json({ error: 'Pedido no encontrado' });

    const detalles = await pool.query(
      `SELECT dp.*, pr.nombre AS producto_nombre
       FROM detalle_pedido dp
       JOIN producto pr ON dp.id_producto = pr.id
       WHERE dp.id_pedido = $1`,
      [id]
    );

    res.json({ ...pedido.rows[0], detalles: detalles.rows });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { id_negocio } = req.body;
    if (!id_negocio) {
      return res.status(400).json({ error: 'id_negocio es requerido' });
    }
    const id_cliente = req.cliente.id;

    const cartItems = await client.query(
      'SELECT ci.id_producto, ci.cantidad, p.precio FROM carrito_item ci JOIN producto p ON ci.id_producto = p.id WHERE ci.id_cliente = $1',
      [id_cliente]
    );
    if (cartItems.rows.length === 0) {
      return res.status(400).json({ error: 'El carrito está vacío' });
    }

    await client.query('BEGIN');

    const pedidoResult = await client.query(
      'INSERT INTO pedido (id_cliente, id_negocio) VALUES ($1, $2) RETURNING id',
      [id_cliente, id_negocio]
    );
    const pedidoId = pedidoResult.rows[0].id;

    for (const item of cartItems.rows) {
      await client.query(
        'INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario) VALUES ($1, $2, $3, $4)',
        [pedidoId, item.id_producto, item.cantidad, item.precio]
      );
    }

    await client.query('DELETE FROM carrito_item WHERE id_cliente = $1', [id_cliente]);

    await client.query('COMMIT');

    const result = await pool.query(
      `SELECT p.*, c.nombre AS cliente_nombre, n.nombre AS negocio_nombre
       FROM pedido p
       JOIN cliente c ON p.id_cliente = c.id
       JOIN negocio n ON p.id_negocio = n.id
       WHERE p.id = $1`,
      [pedidoId]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

const cancelar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `UPDATE pedido SET estado = 'cancelado' WHERE id = $1 AND id_cliente = $2 AND estado = 'ingresado' RETURNING *`,
      [id, req.cliente.id]
    );
    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'No se puede cancelar. El pedido no existe o ya no está en estado ingresado.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM pedido WHERE id = $1 AND id_cliente = $2 RETURNING id',
      [id, req.cliente.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Pedido no encontrado' });
    res.json({ mensaje: 'Pedido eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, cancelar, remove };
