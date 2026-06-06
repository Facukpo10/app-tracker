const pool = require('../db/pool');
const { validationResult } = require('express-validator');

const getPedidos = async (req, res, next) => {
  try {
    const { id_negocio, estado } = req.query;
    if (!id_negocio) return res.status(400).json({ error: 'id_negocio es requerido' });

    let query = `
      SELECT p.*, c.nombre AS cliente_nombre, c.direccion AS cliente_direccion, n.nombre AS negocio_nombre
      FROM pedido p
      JOIN cliente c ON p.id_cliente = c.id
      JOIN negocio n ON p.id_negocio = n.id
      WHERE p.id_negocio = $1
    `;
    const params = [id_negocio];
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

const getPedidoById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const pedido = await pool.query(
      `SELECT p.*, c.nombre AS cliente_nombre, c.direccion AS cliente_direccion, n.nombre AS negocio_nombre
       FROM pedido p
       JOIN cliente c ON p.id_cliente = c.id
       JOIN negocio n ON p.id_negocio = n.id
       WHERE p.id = $1`,
      [id]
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

const updateEstado = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    const estadosValidos = ['ingresado', 'en proceso', 'en camino', 'entregado', 'cancelado'];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({ error: `Estado inválido. Válidos: ${estadosValidos.join(', ')}` });
    }
    const result = await pool.query(
      'UPDATE pedido SET estado = $1 WHERE id = $2 RETURNING *',
      [estado, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Pedido no encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

const createPedido = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { id_cliente, id_negocio, productos } = req.body;

    await client.query('BEGIN');

    const pedidoResult = await client.query(
      'INSERT INTO pedido (id_cliente, id_negocio) VALUES ($1, $2) RETURNING id',
      [id_cliente, id_negocio]
    );
    const pedidoId = pedidoResult.rows[0].id;

    for (const item of productos) {
      const prod = await client.query('SELECT precio FROM producto WHERE id = $1', [item.id_producto]);
      if (prod.rows.length === 0) {
        const err = new Error(`Producto ${item.id_producto} no encontrado`);
        err.status = 404;
        throw err;
      }
      await client.query(
        'INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario) VALUES ($1, $2, $3, $4)',
        [pedidoId, item.id_producto, item.cantidad, prod.rows[0].precio]
      );
    }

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

const getEstadisticas = async (req, res, next) => {
  try {
    const { id_negocio } = req.query;
    if (!id_negocio) return res.status(400).json({ error: 'id_negocio es requerido' });

    const total = await pool.query('SELECT COUNT(*) FROM pedido WHERE id_negocio = $1', [id_negocio]);
    const porEstado = await pool.query(
      "SELECT estado, COUNT(*) FROM pedido WHERE id_negocio = $1 GROUP BY estado ORDER BY array_position(ARRAY['ingresado','en proceso','en camino','entregado','cancelado'], estado)",
      [id_negocio]
    );
    const ingresos = await pool.query(
      `SELECT COALESCE(SUM(dp.cantidad * dp.precio_unitario), 0) AS total
       FROM detalle_pedido dp
       JOIN pedido p ON dp.id_pedido = p.id
       WHERE p.id_negocio = $1`,
      [id_negocio]
    );
    const productosCount = await pool.query('SELECT COUNT(*) FROM producto WHERE id_negocio = $1', [id_negocio]);

    res.json({
      total_pedidos: parseInt(total.rows[0].count),
      por_estado: porEstado.rows,
      ingresos_totales: parseFloat(ingresos.rows[0].total),
      total_productos: parseInt(productosCount.rows[0].count),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPedidos, getPedidoById, updateEstado, createPedido, getEstadisticas };
