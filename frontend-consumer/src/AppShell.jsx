import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import CartDrawer from './components/CartDrawer';
import Productos from './pages/Productos';
import MisPedidos from './pages/MisPedidos';
import { getCart } from './api/carrito';

export default function AppShell() {
  const [cartOpen, setCartOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = useCallback(async () => {
    try {
      const res = await getCart();
      setCartCount(res.data.items.length);
    } catch {}
  }, []);

  useEffect(() => {
    refreshCartCount();
  }, [refreshCartCount]);

  const handlePedidoCreado = () => {
    setCartCount(0);
  };

  return (
    <>
      <Layout cartCount={cartCount} onCartClick={() => setCartOpen(true)}>
        <Routes>
          <Route
            path="/"
            element={<Productos onCartUpdate={refreshCartCount} />}
          />
          <Route path="/mis-pedidos" element={<MisPedidos />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onPedidoCreado={handlePedidoCreado}
      />
    </>
  );
}
