import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ThemeContext } from "../context/ThemeContext"; 
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  // 🌟 1. WORKSPACE STATES ADD KIYE
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState(null);

  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();

  // --- FETCH TASKS ---
  const fetchTasks = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/tasks/fetchalltasks", {
        method: "GET",
        headers: { "auth-token": localStorage.getItem("token") },
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setTasks(data); 
      } else if (response.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } catch (error) {
      console.error("Error fetching tasks for dashboard:", error);
    }
  };

  // 🌟 2. FETCH WORKSPACES FUNCTION
  const fetchWorkspaces = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/workspace/fetchall", {
        method: "GET",
        headers: { "auth-token": localStorage.getItem("token") },
      });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) setWorkspaces(data);
      }
    } catch (error) {
      console.error("Workspaces unable to load:", error);
    }
  };

  // Run when component loads
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
    else {
      fetchTasks();
      fetchWorkspaces(); // 👈 Workspaces bhi load karo
    }
  }, []);

  // 🌟 3. NAYA SMART LOGIC: Sirf selected project ke tasks filter karo
  const currentWorkspaceTasks = tasks.filter(task => 
    activeWorkspace ? task.workspace === activeWorkspace : !task.workspace
  );

  // Ab saari ginti (counting) 'currentWorkspaceTasks' par hogi, 'tasks' par nahi!
  const totalTasks = currentWorkspaceTasks.length;
  
  const completedTasks = currentWorkspaceTasks.filter(task => task.isComplete === true).length;
  
  const inProgressTasks = currentWorkspaceTasks.filter(task => task.status === "In Progress" && task.isComplete !== true).length;
  
  const toDoTasks = totalTasks - completedTasks - inProgressTasks;
  const chartData = [
    { name: "To Do", value: toDoTasks },
    { name: "In Progress", value: inProgressTasks },
    { name: "Completed", value: completedTasks }
  ];
  
  const COLORS = ['#94a3b8', '#8b5cf6', '#10b981'];

  return (
    <div className={`w-full min-h-screen p-8 transition-all duration-500 ${theme === "dark" ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-800"}`}>
      
      {/* 🌟 Dashboard Header (With Switcher) */}
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Overview Dashboard
          </h1>
          <p className={`mt-2 text-lg ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
            Track your productivity and task progress.
          </p>
        </div>

        {/* 🌟 WORKSPACE SWITCHER DROPDOWN */}
        <div className="flex items-center gap-3">
          <select 
            value={activeWorkspace || "personal"} 
            onChange={(e) => setActiveWorkspace(e.target.value === "personal" ? null : e.target.value)}
            className={`px-5 py-3 rounded-xl text-sm font-bold outline-none border-2 cursor-pointer transition-all shadow-md ${theme === "dark" ? "bg-slate-800 border-indigo-500/50 text-indigo-400" : "bg-white border-indigo-200 text-indigo-700 hover:border-indigo-300"}`}
          >
            <option value="personal">👤 Personal Tasks</option>
            {workspaces.map(ws => (
              <option key={ws._id} value={ws._id}>🏢 {ws.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* --- STATS CARDS ROW --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        
        <div className={`p-6 rounded-3xl shadow-lg border-2 transition-all hover:-translate-y-1 ${theme === "dark" ? "bg-slate-800 border-indigo-500/30 shadow-indigo-500/10" : "bg-white border-indigo-100 shadow-indigo-100/50"}`}>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Total Tasks</h3>
          <p className="text-5xl font-black text-indigo-500">{totalTasks}</p>
        </div>

        <div className={`p-6 rounded-3xl shadow-lg border-2 transition-all hover:-translate-y-1 ${theme === "dark" ? "bg-slate-800 border-slate-500/30 shadow-slate-500/10" : "bg-white border-slate-200 shadow-slate-200/50"}`}>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">To Do</h3>
          <p className="text-5xl font-black text-slate-500 dark:text-slate-400">{toDoTasks}</p>
        </div>

        <div className={`p-6 rounded-3xl shadow-lg border-2 transition-all hover:-translate-y-1 ${theme === "dark" ? "bg-slate-800 border-purple-500/30 shadow-purple-500/10" : "bg-white border-purple-100 shadow-purple-100/50"}`}>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">In Progress</h3>
          <p className="text-5xl font-black text-purple-500">{inProgressTasks}</p>
        </div>

        <div className={`p-6 rounded-3xl shadow-lg border-2 transition-all hover:-translate-y-1 ${theme === "dark" ? "bg-slate-800 border-emerald-500/30 shadow-emerald-500/10" : "bg-white border-emerald-100 shadow-emerald-100/50"}`}>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Completed</h3>
          <p className="text-5xl font-black text-emerald-500">{completedTasks}</p>
        </div>

      </div>

      {/* --- GRAPH SECTION --- */}
      <div className={`p-8 rounded-3xl shadow-2xl border ${theme === "dark" ? "bg-slate-800/80 border-slate-700" : "bg-white border-slate-100"}`}>
        <h2 className="text-2xl font-bold mb-6">Task Distribution</h2>
        
        {totalTasks === 0 ? (
          <div className="flex items-center justify-center h-64 text-slate-400 font-medium">
            No tasks in this workspace! Create some tasks to see your chart! 📊
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                    color: theme === 'dark' ? '#fff' : '#000',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }} 
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

    </div>
  );
}

export default Dashboard;