import { useState, useEffect } from 'react';
import { getEstadisticas } from '../api/pedidos';
import EstadoBadge from '../components/EstadoBadge';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEstadisticas()
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return <p className="text-gray-500">Cargando...</p>;

  const cards = [
    {
      label: 'Total Pedidos',
      value: data?.total_pedidos ?? 0,
      color: 'bg-blue-500',
    },
    {
      label: 'Productos',
      value: data?.total_productos ?? 0,
      color: 'bg-green-500',
    },
    {
      label: 'Ingresos Totales',
      value: `$${(data?.ingresos_totales ?? 0).toFixed(2)}`,
      color: 'bg-yellow-500',
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-500">{card.label}</p>
            <p className="text-3xl font-bold mt-2">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Pedidos por Estado</h2>
        {data?.por_estado?.length > 0 ? (
          <div className="space-y-3">
            {data.por_estado.map((item) => (
              <div
                key={item.estado}
                className="flex items-center justify-between"
              >
                <EstadoBadge estado={item.estado} />
                <span className="text-lg font-medium">{item.count}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No hay pedidos aún</p>
        )}
      </div>
    </div>
  );
}
