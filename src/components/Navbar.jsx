import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import { useNavigate } from "react-router-dom"; // 👈 Naya Add Kiya: Ek page se dusre page par jane ke liye

function Navbar() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate(); 
  
  // 👈 Naya Add Kiya: Yeh check karega ki user ne login kiya hua hai ya nahi
  const token = localStorage.getItem("token"); 

  return (
    <nav className="w-full p-4 bg-white dark:bg-slate-800 shadow-md transition-colors duration-300 flex justify-between items-center sticky top-0 z-50">
      
      {/* 👈 Naya Add Kiya: Logo par click karne se ab seedha Home page par aa jayenge */}
      <h1 
        onClick={() => navigate("/")} 
        className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 tracking-wide cursor-pointer hover:scale-105 transition-all"
      >
        ToDo App
      </h1>
      
      {/* Right side ke buttons ka dabba */}
      <div className="flex items-center gap-4">
        
        {/* 🌟 NAYA PROFILE BUTTON YAHAN HAI 🌟 */}
        {/* Yeh sirf tab dikhega jab user ke paas token hoga (matlab wo login hoga) */}
        {/* {token && (
          // <button
          //   onClick={() => navigate("/profile")}
          //   className="flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
          // >
          //   <span className="text-lg">👤</span> 
          //   <span className="hidden sm:inline">Profile</span>
          // </button>
        )} */}

        {/* Tera purana Theme Toggle Button
        <button
          onClick={toggleTheme}
          className="flex items-center gap-2 px-4 py-2 rounded-full font-semibold bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-yellow-400 hover:scale-105 transition-all shadow-sm"
        >
          {theme === "light" ? (
            <>🌙 <span className="text-sm">Dark</span></>
          ) : (
            <>☀️ <span className="text-sm">Light</span></>
          )}
        </button> */}
      </div>

    </nav>
  );
}

export default Navbar;