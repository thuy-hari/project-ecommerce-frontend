import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LoginPage } from './pages/LoginPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { StorefrontPage } from './pages/StorefrontPage';

/**
 * Root React Router configuration wrapped in AuthProvider (JWT session state)
 * and CartProvider (shopping cart state).
 */
export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Navbar
            onOpenCart={() => setCartOpen(true)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />
          <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
          <Routes>
            <Route
              path="/"
              element={
                <StorefrontPage
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  searchQuery={searchQuery}
                />
              }
            />
            <Route
              path="/products/:id"
              element={<ProductDetailPage onOpenCart={() => setCartOpen(true)} />}
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/orders" element={<OrdersPage />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
