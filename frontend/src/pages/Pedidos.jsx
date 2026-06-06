import { useState, useEffect } from 'react';
import { getPedidos, updateEstado, getPedido } from '../api/pedidos';
import EstadoBadge from '../components/EstadoBadge';
import ModalPedido from '../components/ModalPedido';

const estados = ['ingresado', 'en proceso', 'en camino', 'entregado', 'cancelado'];

const nextEstado = {
  ingresado: 'en proceso',
  'en proceso': 'en camino',
  'en camino': 'entregado',
};

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [detalle, setDetalle] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getPedidos(filtro || undefined)
      .then((res) => setPedidos(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filtro]);

  const handleCambiarEstado = async (id, estado) => {
    try {
      await updateEstado(id, estado);
      load();
    } catch {
      alert('Error al cambiar estado');
    }
  };

  const handleCancelar = async (id) => {
    if (!confirm('¿Cancelar este pedido?')) return;
    try {
      await updateEstado(id, 'cancelado');
      load();
    } catch {
      alert('Error al cancelar pedido');
    }
  };

  const verDetalle = async (id) => {
    try {
      const res = await getPedido(id);
      setDetalle(res.data);
    } catch {
      alert('Error al obtener detalle');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pedidos</h1>

      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setFiltro('')}
          className={`px-3 py-1 rounded-full text-sm ${
            !filtro
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Todos
        </button>
        {estados.map((e) => (
          <button
            key={e}
            onClick={() => setFiltro(e)}
            className={`px-3 py-1 rounded-full text-sm ${
              filtro === e
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {e}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                  #
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                  Cliente
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                  Fecha
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                  Estado
                </th>
                <th className="text-right px-4 py-3 text-sm font-medium text-gray-500">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {pedidos.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500">
                    No hay pedidos
                  </td>
                </tr>
              )}
              {pedidos.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-3 font-medium">#{p.id}</td>
                  <td className="px-4 py-3">{p.cliente_nombre}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(p.fecha_pedido).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <EstadoBadge estado={p.estado} />
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => verDetalle(p.id)}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      Ver
                    </button>
                    {nextEstado[p.estado] && (
                      <button
                        onClick={() =>
                          handleCambiarEstado(p.id, nextEstado[p.estado])
                        }
                        className="text-green-600 hover:text-green-800 text-sm"
                      >
                        {nextEstado[p.estado]}
                      </button>
                    )}
                    {p.estado !== 'cancelado' && p.estado !== 'entregado' && (
                      <button
                        onClick={() => handleCancelar(p.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Cancelar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detalle && (
        <ModalPedido pedido={detalle} onClose={() => setDetalle(null)} />
      )}
    </div>
  );
}
