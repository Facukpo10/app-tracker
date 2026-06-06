import { useState, useEffect } from 'react';
import { getClientes } from '../api/clientes';
import { getProductos } from '../api/productos';
import { createPedido } from '../api/pedidos';
import { ID_NEGOCIO } from '../config';

export default function NuevoPedido() {
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [idCliente, setIdCliente] = useState('');
  const [items, setItems] = useState([{ id_producto: '', cantidad: 1 }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    getClientes()
      .then((res) => setClientes(res.data))
      .catch(() => {});
    getProductos()
      .then((res) => setProductos(res.data))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await createPedido({
        id_cliente: parseInt(idCliente),
        id_negocio: ID_NEGOCIO,
        productos: items.map((i) => ({
          id_producto: parseInt(i.id_producto),
          cantidad: parseInt(i.cantidad),
        })),
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear pedido');
    } finally {
      setSaving(false);
    }
  };

  const addItem = () => setItems([...items, { id_producto: '', cantidad: 1 }]);

  const removeItem = (idx) =>
    setItems(items.filter((_, i) => i !== idx));

  const updateItem = (idx, field, value) => {
    const copy = [...items];
    copy[idx][field] = value;
    setItems(copy);
  };

  if (success) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl text-green-600 font-bold mb-4">
          ¡Pedido creado con éxito!
        </p>
        <button
          onClick={() => {
            setSuccess(false);
            setIdCliente('');
            setItems([{ id_producto: '', cantidad: 1 }]);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Nuevo Pedido
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Nuevo Pedido</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg shadow p-6 max-w-xl"
      >
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cliente
          </label>
          <select
            required
            value={idCliente}
            onChange={(e) => setIdCliente(e.target.value)}
            className="w-full rounded border-gray-300 border px-3 py-2"
          >
            <option value="">Seleccionar cliente</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} (@{c.usuario})
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700">
              Productos
            </label>
            <button
              type="button"
              onClick={addItem}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              + Agregar producto
            </button>
          </div>

          <div className="space-y-2">
            {items.map((item, idx) => (
              <div key={idx} className="flex gap-2 items-end">
                <div className="flex-1">
                  <select
                    required
                    value={item.id_producto}
                    onChange={(e) =>
                      updateItem(idx, 'id_producto', e.target.value)
                    }
                    className="w-full rounded border-gray-300 border px-3 py-2"
                  >
                    <option value="">Seleccionar</option>
                    {productos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} - ${parseFloat(p.precio).toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-24">
                  <input
                    type="number"
                    min="1"
                    required
                    value={item.cantidad}
                    onChange={(e) =>
                      updateItem(idx, 'cantidad', e.target.value)
                    }
                    className="w-full rounded border-gray-300 border px-3 py-2"
                    placeholder="Cant."
                  />
                </div>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="text-red-500 hover:text-red-700 px-2"
                  >
                    X
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-red-600 text-sm mb-4">{error}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Creando...' : 'Crear Pedido'}
        </button>
      </form>
    </div>
  );
}
