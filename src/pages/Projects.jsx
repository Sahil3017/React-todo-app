import React, { useState, useEffect, useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

function Projects() {
  const [workspaces, setWorkspaces] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();

  // Component load hote hi projects mangwao
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    } else {
      fetchWorkspaces();
    }
  }, []);

  const fetchWorkspaces = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/workspace/fetchall", {
        method: "GET",
        headers: { "auth-token": localStorage.getItem("token") },
      });
      if (response.ok) {
        const data = await response.json();
        setWorkspaces(data);
      } else {
        toast.error("Projects load karne mein dikkat aayi!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Server se connect nahi ho paya!");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className={`flex justify-center items-center h-full ${theme === "dark" ? "text-white" : "text-slate-800"}`}>
        <h2 className="text-2xl font-bold animate-pulse">Loading your workspaces... ⏳</h2>
      </div>
    );
  }

  return (
    <div className={`w-full min-h-screen p-8 transition-all duration-500 ${theme === "dark" ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-800"}`}>
      
      {/* 🌟 HEADER */}
      <div className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            My Projects
          </h1>
          <p className={`mt-2 text-lg ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
            Manage and view all your workspaces in one place.
          </p>
        </div>
        
        {/* Go to Tasks Button (General - Bina kisi specific ID ke) */}
        <button 
          onClick={() => navigate('/tasks')}
          className="px-6 py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-lg hover:-translate-y-1"
        >
          Go to My Tasks 📝
        </button>
      </div>

      {/* 🌟 PROJECTS GRID */}
      {workspaces.length === 0 ? (
        <div className={`p-12 text-center rounded-3xl border-2 border-dashed ${theme === "dark" ? "border-slate-700 bg-slate-800/50" : "border-slate-200 bg-white"}`}>
          <div className="text-6xl mb-4">🏢</div>
          <h2 className="text-2xl font-bold mb-2">No Projects Found</h2>
          <p className="text-slate-500 mb-6">You haven't created or joined any projects yet.</p>
          <button 
            onClick={() => navigate('/tasks')}
            className="px-6 py-3 rounded-xl font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 transition-all"
          >
            Go to Tasks to Create One
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {workspaces.map((ws) => {
            // Random gradient colors banate hain card ke top ke liye
            const gradients = [
              "from-indigo-500 to-purple-500",
              "from-emerald-400 to-teal-500",
              "from-rose-400 to-orange-500",
              "from-blue-400 to-cyan-500"
            ];
            const randomGradient = gradients[ws._id.charCodeAt(ws._id.length - 1) % gradients.length];

            return (
              <div 
                key={ws._id} 
                className={`group flex flex-col rounded-3xl overflow-hidden shadow-lg border transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl ${
                  theme === "dark" ? "bg-slate-800 border-slate-700 shadow-slate-900/50" : "bg-white border-slate-100 shadow-slate-200"
                }`}
              >
                {/* Card Top Color Bar */}
                <div className={`h-24 bg-gradient-to-r ${randomGradient} relative`}>
                  <div className="absolute -bottom-6 left-6 w-12 h-12 bg-white dark:bg-slate-800 rounded-xl shadow-md flex items-center justify-center text-2xl border-4 border-slate-50 dark:border-slate-900">
                    🏢
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6 pt-10 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold mb-1 truncate" title={ws.name}>{ws.name}</h3>
                  <p className={`text-xs font-semibold mb-4 ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
                    ID: {ws._id.slice(-6).toUpperCase()}
                  </p>

                  <div className="mt-auto pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <span className="text-xs font-bold px-3 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg">
                      👥 {ws.members ? ws.members.length : 1} Members
                    </span>
                    
                    {/* 🌟 NAYA CODE: YAHAN HONA CHAHIYE THA! Ab yeh specific card ki ID bhejega */}
                    <button 
                      onClick={() => navigate('/tasks', { state: { selectedWorkspace: ws._id } })} 
                      className={`text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity ${theme === "dark" ? "text-indigo-400 hover:text-indigo-300" : "text-indigo-600 hover:text-indigo-700"}`}
                    >
                      Open Task &rarr;
                    </button>

                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}

export default Projects;