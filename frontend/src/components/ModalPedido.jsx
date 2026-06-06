import EstadoBadge from './EstadoBadge';

export default function ModalPedido({ pedido, onClose }) {
  if (!pedido) return null;

  const total = pedido.detalles?.reduce(
    (sum, d) => sum + d.cantidad * parseFloat(d.precio_unitario),
    0
  ) || 0;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg p-6 w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">Pedido #{pedido.id}</h2>
          <EstadoBadge estado={pedido.estado} />
        </div>

        <div className="space-y-2 text-sm mb-4 border-b pb-4">
          <p>
            <span className="font-medium">Cliente:</span>{' '}
            {pedido.cliente_nombre}
          </p>
          <p>
            <span className="font-medium">Dirección:</span>{' '}
            {pedido.cliente_direccion}
          </p>
          <p>
            <span className="font-medium">Negocio:</span>{' '}
            {pedido.negocio_nombre}
          </p>
          <p>
            <span className="font-medium">Fecha:</span>{' '}
            {new Date(pedido.fecha_pedido).toLocaleString()}
          </p>
        </div>

        <h3 className="font-medium mb-2">Productos</h3>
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
            {pedido.detalles?.map((d) => (
              <tr key={d.id} className="border-b last:border-0">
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
          <tfoot>
            <tr className="font-medium border-t">
              <td colSpan="3" className="text-right py-2">
                Total
              </td>
              <td className="text-right py-2">${total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        <div className="flex justify-end mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
