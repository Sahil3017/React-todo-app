import React, { useState, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ThemeContext } from '../context/ThemeContext';

function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const location = useLocation();
  const navigate = useNavigate();

  // Navigation Links ki list
  // Navigation Links ki list (Updated as per your App.jsx routes)
  const navLinks = [
    { name: "Overview", path: "/", icon: "📊" },
    { name: "My Tasks", path: "/tasks", icon: "📝" },
    { name: "Profile", path: "/profile", icon: "👤" },
    { name: "Projects", path: "/projects", icon: "🏢" }, // Future ke liye
    { name: "Activities", path: "/activities", icon: "📅" } // Future ke liye
  ];
  // Logout Function
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div 
      className={`h-screen relative flex flex-col transition-all duration-300 border-r-2 shadow-xl z-50 ${
        isCollapsed ? "w-20" : "w-64"
      } ${
        theme === "dark" 
          ? "bg-slate-900 border-slate-800 text-white" 
          : "bg-white border-slate-100 text-slate-800"
      }`}
    >
      {/* 🌟 1. LOGO & COLLAPSE BUTTON */}
      <div className="flex items-center justify-between p-5 border-b border-slate-700/20">
        {!isCollapsed && (
          <h1 className="text-2xl font-black bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent truncate">
            ToDo.
          </h1>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`p-2 rounded-lg transition-all ${theme === "dark" ? "hover:bg-slate-800" : "hover:bg-slate-100"}`}
        >
          {isCollapsed ? "➡️" : "⬅️"}
        </button>
      </div>

      {/* 🌟 2. NAVIGATION LINKS */}
      <div className="flex-1 py-6 flex flex-col gap-2 px-3 overflow-y-auto custom-scrollbar">
        {navLinks.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link 
              key={link.name}
              to={link.path}
              className={`flex items-center gap-4 p-3 rounded-xl transition-all whitespace-nowrap overflow-hidden ${
                isActive 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 font-bold" 
                  : theme === "dark" 
                    ? "text-slate-400 hover:bg-slate-800 hover:text-white" 
                    : "text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
              }`}
            >
              <span className="text-xl">{link.icon}</span>
              {!isCollapsed && <span>{link.name}</span>}
            </Link>
          );
        })}
      </div>

      {/* 🌟 3. BOTTOM SECTION (Profile, Logout, Theme) */}
      <div className="p-4 border-t border-slate-700/20 flex flex-col gap-3">
        
        {/* Profile (Placeholder for now) */}
        <div className={`flex items-center gap-3 p-2 rounded-xl mb-2 ${theme === "dark" ? "bg-slate-800/50" : "bg-slate-50"}`}>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
            S {/* Sahil ka S */}
          </div>
          {!isCollapsed && (
            <div className="flex flex-col truncate">
              <span className="text-sm font-bold truncate">Sahil</span>
              <span className="text-xs text-slate-500 truncate">Admin</span>
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button 
          onClick={handleLogout}
          className={`flex items-center gap-4 p-3 rounded-xl transition-all font-bold whitespace-nowrap overflow-hidden text-rose-500 ${theme === "dark" ? "hover:bg-rose-500/10" : "hover:bg-rose-50"}`}
        >
          <span className="text-xl">🚪</span>
          {!isCollapsed && <span>Logout</span>}
        </button>

        {/* Theme Toggle Button (Tere requirement ke hisaab se sabse neeche) */}
        <button 
          onClick={toggleTheme}
          className={`flex items-center gap-4 p-3 rounded-xl transition-all font-bold whitespace-nowrap overflow-hidden ${theme === "dark" ? "text-amber-400 hover:bg-slate-800" : "text-indigo-600 hover:bg-indigo-50"}`}
        >
          <span className="text-xl">{theme === "dark" ? "☀️" : "🌙"}</span>
          {!isCollapsed && <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>}
        </button>

      </div>
    </div>
  );
}

export default Sidebar;