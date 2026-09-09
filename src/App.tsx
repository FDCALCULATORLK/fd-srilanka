import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Calculator from './pages/Calculator';
import Compare from './pages/Compare';
import Banks from './pages/Banks';
import About from './pages/About';
import { AuthProvider, useAuth } from './components/AuthProvider';
import Login from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminBanks from './pages/admin/Banks';
import AdminRates from './pages/admin/Rates';
import AdminSync from './pages/admin/Sync';
import AdminLayout from './pages/admin/AdminLayout';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800 font-sans">
          <Routes>
            {/* Admin Routes - without standard Navbar/Footer */}
            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin" element={<RequireAuth><AdminLayout /></RequireAuth>}>
              <Route index element={<AdminDashboard />} />
              <Route path="banks" element={<AdminBanks />} />
              <Route path="rates" element={<AdminRates />} />
              <Route path="sync" element={<AdminSync />} />
            </Route>

            {/* Public Routes - with standard Navbar/Footer */}
            <Route path="*" element={
              <>
                <Navbar />
                <main className="flex-grow">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/calculator" element={<Calculator />} />
                    <Route path="/compare" element={<Compare />} />
                    <Route path="/banks" element={<Banks />} />
                    <Route path="/about" element={<About />} />
                  </Routes>
                </main>
                <Footer />
              </>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}
