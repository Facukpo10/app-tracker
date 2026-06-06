import { useState, useEffect } from 'react';
import { getProductos } from '../api/productos';
import { addItem } from '../api/carrito';

export default function Productos({ onCartUpdate }) {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProductos()
      .then((res) => setProductos(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (prod) => {
    try {
      await addItem(prod.id, 1);
      onCartUpdate();
    } catch {
      alert('Error al agregar al carrito');
    }
  };

  if (loading) {
    return <p className="text-gray-500 text-center py-10">Cargando productos...</p>;
  }

  if (productos.length === 0) {
    return (
      <p className="text-gray-500 text-center py-10">
        No hay productos disponibles.
      </p>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Productos</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {productos.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-lg shadow p-4 flex flex-col"
          >
            <div className="h-32 bg-gray-100 rounded-lg mb-3 flex items-center justify-center text-gray-400 text-4xl">
              🍽️
            </div>
            <h3 className="font-semibold text-gray-800">{p.nombre}</h3>
            {p.detalle && (
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                {p.detalle}
              </p>
            )}
            <div className="mt-auto pt-3 flex items-center justify-between">
              <span className="font-bold text-lg text-gray-800">
                ${parseFloat(p.precio).toFixed(2)}
              </span>
              <button
                onClick={() => handleAdd(p)}
                className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
              >
                Agregar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
