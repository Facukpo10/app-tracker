import { useState, useEffect } from 'react';
import { getCart, addItem, removeItem } from '../api/carrito';
import { createPedido } from '../api/pedidos';
import { ID_NEGOCIO } from '../config';

export default function CartDrawer({ open, onClose, onPedidoCreado }) {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [placing, setPlacing] = useState(false);

  const loadCart = async () => {
    if (!open) return;
    setLoading(true);
    try {
      const res = await getCart();
      setCart(res.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    loadCart();
  }, [open]);

  const handleQuantity = async (idProducto, newCantidad) => {
    if (newCantidad < 1) return;
    try {
      await addItem(idProducto, newCantidad);
      loadCart();
    } catch {}
  };

  const handleRemove = async (idProducto) => {
    try {
      await removeItem(idProducto);
      loadCart();
    } catch {}
  };

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      await createPedido({ id_negocio: ID_NEGOCIO });
      onPedidoCreado();
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al crear pedido');
    }
    setPlacing(false);
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-40"
          onClick={onClose}
        />
      )}
      <div
        className={`fixed top-0 right-0 h-full w-96 bg-white shadow-xl z-50 transform transition-transform flex flex-col ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b shrink-0">
          <h2 className="font-bold text-lg">Carrito</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ✕
          </button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          {loading ? (
            <p className="text-gray-500 text-sm">Cargando...</p>
          ) : cart.items.length === 0 ? (
            <p className="text-gray-500 text-sm">El carrito está vacío</p>
          ) : (
            <div className="space-y-3">
              {cart.items.map((item) => (
                <div
                  key={item.id_producto}
                  className="flex gap-3 items-center border-b pb-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {item.nombre}
                    </p>
                    <p className="text-sm text-gray-500">
                      ${item.precio.toFixed(2)} c/u
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() =>
                        handleQuantity(item.id_producto, item.cantidad - 1)
                      }
                      className="w-7 h-7 rounded border border-gray-300 text-sm hover:bg-gray-100"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm">
                      {item.cantidad}
                    </span>
                    <button
                      onClick={() =>
                        handleQuantity(item.id_producto, item.cantidad + 1)
                      }
                      className="w-7 h-7 rounded border border-gray-300 text-sm hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => handleRemove(item.id_producto)}
                    className="text-red-500 hover:text-red-700 text-sm shrink-0"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t bg-white p-4 shrink-0">
          <div className="flex justify-between mb-3">
            <span className="font-bold">Total</span>
            <span className="font-bold">
              ${cart.total.toFixed(2)}
            </span>
          </div>
          <button
            onClick={handlePlaceOrder}
            disabled={cart.items.length === 0 || placing}
            className="w-full py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
          >
            {placing ? 'Creando pedido...' : 'Realizar Pedido'}
          </button>
        </div>
      </div>
    </>
  );
}
