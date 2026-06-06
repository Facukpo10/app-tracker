import { useState, useEffect } from 'react';
import { getPedidos, cancelPedido, getPedido } from '../api/pedidos';
import EstadoBadge from '../components/EstadoBadge';

export default function MisPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detalle, setDetalle] = useState(null);

  const load = () => {
    setLoading(true);
    getPedidos()
      .then((res) => setPedidos(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (id) => {
    if (!confirm('¿Cancelar este pedido?')) return;
    try {
      await cancelPedido(id);
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al cancelar');
    }
  };

  const verDetalle = async (id) => {
    try {
      const res = await getPedido(id);
      setDetalle(res.data);
    } catch {}
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Mis Pedidos</h1>

      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : pedidos.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500">No tenés pedidos aún.</p>
          <p className="text-sm text-gray-400 mt-1">
            Agregá productos al carrito y realizá tu primer pedido.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pedidos.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-lg shadow p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <span className="font-medium text-gray-800">#{p.id}</span>
                <span className="text-sm text-gray-500">
                  {new Date(p.fecha_pedido).toLocaleDateString()}
                </span>
                <EstadoBadge estado={p.estado} />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => verDetalle(p.id)}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Ver
                </button>
                {p.estado === 'ingresado' && (
                  <button
                    onClick={() => handleCancel(p.id)}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {detalle && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setDetalle(null)}
        >
          <div
            className="bg-white rounded-lg p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">Pedido #{detalle.id}</h2>
              <EstadoBadge estado={detalle.estado} />
            </div>

            <div className="space-y-2 text-sm mb-4 border-b pb-4">
              <p>
                <span className="font-medium">Negocio:</span>{' '}
                {detalle.negocio_nombre}
              </p>
              <p>
                <span className="font-medium">Fecha:</span>{' '}
                {new Date(detalle.fecha_pedido).toLocaleString()}
              </p>
            </div>

            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Producto</th>
                  <th className="text-right py-2">Cant.</th>
                  <th className="text-right py-2">Precio</th>
                  <th className="text-right py-2">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {detalle.detalles?.map((d) => (
                  <tr key={d.id} className="border-b">
                    <td className="py-2">{d.producto_nombre}</td>
                    <td className="text-right py-2">{d.cantidad}</td>
                    <td className="text-right py-2">
                      ${parseFloat(d.precio_unitario).toFixed(2)}
                    </td>
                    <td className="text-right py-2">
                      ${(d.cantidad * parseFloat(d.precio_unitario)).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end mt-4">
              <button
                onClick={() => setDetalle(null)}
                className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
