import { useState, useEffect } from 'react';
import './app.css';

import Login from './components/Login';
import Sidebar from './components/Sidebar';
import CategoriesPage from './components/CategoriesPage';
import ProductsPage from './components/ProductsPage';
import StockPage from './components/StockPage';
import StockMovementsPage from './components/StockMovementsPage';
import SalesPage from './components/SalesPage';
import AccountPage from './components/AccountPage';
import LowStockPage from './components/LowStockPage';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activePage, setActivePage] = useState('categories'); // Controlled by Sidebar clicks
  const [selectedId, setSelectedId] = useState(null);

  // Captured Account Profile Parameters
  const [username, setUsername] = useState('');
  const [userRole, setUserRole] = useState(''); // 'admin', 'manager', 'cashier'

  // Nav Function
  const navigateTo = (page, id = null) => {
    setActivePage(page);
    setSelectedId(id);
  };

  useEffect(() => {
    const token = localStorage.getItem('jwt_access_token');

    if (token) {
      setIsAuthenticated(true);
      decodeTokenRole(token);
    }
  }, []);

  const decodeTokenRole = (token) => {
    try {
      const payloadBase64 = token.split('.')[1];
      const decodedPayload = JSON.parse(atob(payloadBase64));

      console.log("JWT Payload:", decodedPayload);

      if (decodedPayload.username) {
        setUsername(decodedPayload.username);
      }

      if (decodedPayload.role) {
        setUserRole(decodedPayload.role);
      }

    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    //return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
    return <Login onLoginSuccess={(token) => { decodeTokenRole(token); setIsAuthenticated(true);}}/>
  }

  // Central Router Layout Resolver Engine Switch Case
  const renderActivePage = () => {
    switch (activePage) {
      case 'products': return <ProductsPage userRole={userRole} navigateTo={navigateTo} selectedId={selectedId} />;
      case 'categories': return <CategoriesPage userRole={userRole} navigateTo={navigateTo} selectedId={selectedId} />;
      case 'stocks': return <StockPage />;
      case 'movements': return <StockMovementsPage userRole={userRole} />;
      case 'sales': return <SalesPage />;
      case 'low': return <LowStockPage />;
      case 'account': return <AccountPage username={username} userRole={userRole} />;
      default: return <CategoriesPage userRole={userRole} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-200 antialiased selection:bg-sky-500 selection:text-white">
      <nav className="border-b border-slate-900 bg-slate-900 px-6 py-4 flex justify-between items-center shadow-lg sticky top-0 z-40">
        <h1 className="text-base font-black tracking-widest text-sky-400">INVENTORY DASHBOARD</h1>
        
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setActivePage('account')}
            className="font-mono text-xs font-bold tracking-wider text-slate-300 hover:text-sky-400 transition underline decoration-slate-700 decoration-2 underline-offset-4"
          >
            {username}
          </button>
          <button 
            onClick={handleLogout} 
            className="rounded-lg border border-slate-800 px-3 py-1.5 text-xs font-bold text-slate-400 hover:bg-slate-950 hover:border-slate-700 hover:text-rose-400 transition"
          >
            LOGOUT
          </button>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl p-6 grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Sidebar (3/12 Columns) */}
        <div className="lg:col-span-3 lg:sticky lg:top-24">
          <Sidebar currentView={activePage} navigateTo={setActivePage} />
        </div>

        {/* Content Dashboard View (9/12 Columns) */}
        <div className="lg:col-span-9">
          {renderActivePage()}
        </div>
      </div>
    </div>
  );
}
