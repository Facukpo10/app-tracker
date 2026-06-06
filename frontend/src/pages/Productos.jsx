import { useState, useEffect } from 'react';
import {
  getProductos,
  createProducto,
  updateProducto,
  deleteProducto,
} from '../api/productos';
import ModalProducto from '../components/ModalProducto';

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getProductos()
      .then((res) => setProductos(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (data) => {
    try {
      if (editing) {
        await updateProducto(editing.id, data);
      } else {
        await createProducto(data);
      }
      setModalOpen(false);
      setEditing(null);
      load();
    } catch (err) {
      alert('Error al guardar producto');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este producto?')) return;
    try {
      await deleteProducto(id);
      load();
    } catch (err) {
      alert('Error al eliminar producto');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Productos</h1>
        <button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          + Agregar Producto
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                  Nombre
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">
                  Detalle
                </th>
                <th className="text-right px-4 py-3 text-sm font-medium text-gray-500">
                  Precio
                </th>
                <th className="text-right px-4 py-3 text-sm font-medium text-gray-500">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {productos.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-8 text-gray-500"
                  >
                    No hay productos. Crea uno nuevo.
                  </td>
                </tr>
              )}
              {productos.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-3">{p.nombre}</td>
                  <td className="px-4 py-3 text-gray-500">{p.detalle || '-'}</td>
                  <td className="px-4 py-3 text-right">
                    ${parseFloat(p.precio).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    <button
                      onClick={() => {
                        setEditing(p);
                        setModalOpen(true);
                      }}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <ModalProducto
          producto={editing}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
