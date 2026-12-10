import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminRoute } from './components/AdminRoute';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { CadastroPage } from './pages/CadastroPage';
import { CardapioPage } from './pages/CardapioPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MeusPedidosPage } from './pages/MeusPedidosPage';
import { MinhaContaPage } from './pages/MinhaContaPage';
import { AdminClientesPage } from './pages/admin/AdminClientesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminPedidosPage } from './pages/admin/AdminPedidosPage';
import { AdminProdutosPage } from './pages/admin/AdminProdutosPage';

function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-brand-creme text-brand-carvao">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Rotas Públicas e do Cliente */}
            <Route path="/" element={<PublicShell><LandingPage /></PublicShell>} />
            <Route path="/cardapio" element={<PublicShell><CardapioPage /></PublicShell>} />
            <Route path="/cadastro" element={<PublicShell><CadastroPage /></PublicShell>} />
            <Route path="/login" element={<PublicShell><LoginPage /></PublicShell>} />
            <Route
              path="/checkout"
              element={
                <PublicShell>
                  <ProtectedRoute>
                    <CheckoutPage />
                  </ProtectedRoute>
                </PublicShell>
              }
            />
            <Route
              path="/minha-conta"
              element={
                <PublicShell>
                  <ProtectedRoute>
                    <MinhaContaPage />
                  </ProtectedRoute>
                </PublicShell>
              }
            />
            <Route
              path="/meus-pedidos"
              element={
                <PublicShell>
                  <ProtectedRoute>
                    <MeusPedidosPage />
                  </ProtectedRoute>
                </PublicShell>
              }
            />

            {/* Rotas Administrativas */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin/dashboard"
              element={
                <AdminRoute>
                  <AdminDashboardPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/produtos"
              element={
                <AdminRoute>
                  <AdminProdutosPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/clientes"
              element={
                <AdminRoute>
                  <AdminClientesPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/pedidos"
              element={
                <AdminRoute>
                  <AdminPedidosPage />
                </AdminRoute>
              }
            />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
