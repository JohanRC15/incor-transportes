import React, { useContext } from 'react';
import { LogOut, Bell, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

export function Header({ title = "INCOR Transportes" }) {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Error cerrando sesión', error);
    }
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10">
      <div className="flex items-center">
        <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
      </div>
      
      <div className="flex items-center gap-4">
        <button className="text-gray-500 hover:text-primary transition-colors p-2 rounded-full hover:bg-gray-100">
          <Bell className="w-5 h-5" />
        </button>
        
        <div className="h-8 w-px bg-gray-200 mx-2"></div>
        
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-sm font-medium text-gray-700">{user?.usuario || 'Cargando...'}</span>
            <span className="text-xs text-gray-500">Administrador</span>
          </div>
          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-primary">
            <User className="w-5 h-5" />
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="ml-4 text-gray-500 hover:text-red-600 transition-colors p-2 rounded-full hover:bg-red-50"
          title="Cerrar Sesión"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
