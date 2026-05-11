import React, { useContext } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Send, 
  FileText, 
  ShieldCheck, 
  LogOut, 
  Settings,
  Banknote,
  PiggyBank
} from 'lucide-react';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const adminLinks = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'User Management', path: '/admin/users', icon: <Users size={20} /> },
    { name: 'Loan Approvals', path: '/admin/loans', icon: <ShieldCheck size={20} /> },
  ];

  const userLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Transfer Money', path: '/transfer', icon: <Send size={20} /> },
    { name: 'Beneficiaries', path: '/beneficiaries', icon: <Users size={20} /> },
    { name: 'Statements', path: '/statements', icon: <FileText size={20} /> },
    { name: 'Loans', path: '/loans', icon: <Banknote size={20} /> },
    { name: 'Fixed Deposits', path: '/fds', icon: <PiggyBank size={20} /> },
    { name: 'Bill Payments', path: '/bills', icon: <CreditCard size={20} /> },
    { name: 'Profile Settings', path: '/profile', icon: <Settings size={20} /> },
  ];

  const links = user?.role === 'admin' ? adminLinks : userLinks;

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="h-16 flex items-center justify-center border-b border-slate-700">
          <h1 className="text-xl font-bold text-blue-400">Gringotts Bank</h1>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <nav className="space-y-1 px-2">
            {links.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                  location.pathname === link.path ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <div className={`mr-3 flex-shrink-0 ${location.pathname === link.path ? 'text-white' : 'text-slate-400 group-hover:text-white'}`}>
                  {link.icon}
                </div>
                {link.name}
              </Link>
            ))}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center text-sm font-medium text-slate-300 mb-4 px-2">
            <span className="truncate">{user?.name}</span>
            {user?.role === 'admin' && <span className="ml-2 px-2 py-0.5 rounded text-xs bg-red-500 text-white">Admin</span>}
          </div>
          <button
            onClick={handleLogout}
            className="group flex w-full items-center px-2 py-2 text-sm font-medium rounded-md text-red-400 hover:bg-slate-800 hover:text-red-300 transition-colors"
          >
            <LogOut size={20} className="mr-3" />
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6">
          <h2 className="text-lg font-semibold text-slate-800">
            {links.find(l => l.path === location.pathname)?.name || 'Dashboard'}
          </h2>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
