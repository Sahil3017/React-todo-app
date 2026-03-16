import React, { useState, useEffect, useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { Gantt, ViewMode } from 'gantt-task-react';
import "gantt-task-react/dist/index.css"; 

function Activities() {
  const [tasks, setTasks] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState("");
  const [viewMode, setViewMode] = useState(ViewMode.Day);
  const [isLoading, setIsLoading] = useState(true);
  
  // 🌟 NAYA FEATURE: Task Popup ke liye State
  const [selectedTaskDetails, setSelectedTaskDetails] = useState(null);
  
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();

  // 1. Data Mangwao (Tasks & Workspaces)
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [wsResponse, taskResponse] = await Promise.all([
        fetch("http://localhost:5000/api/workspace/fetchall", { headers: { "auth-token": localStorage.getItem("token") } }),
        fetch("http://localhost:5000/api/tasks/fetchalltasks", { headers: { "auth-token": localStorage.getItem("token") } })
      ]);

      if (wsResponse.ok && taskResponse.ok) {
        const wsData = await wsResponse.json();
        const taskData = await taskResponse.json();
        
        setWorkspaces(wsData);
        setTasks(taskData);
        
        if (wsData.length > 0) {
          setActiveWorkspace(wsData[0]._id);
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 🌟 Overdue check karne ka logic (Modal me badge lagane ke liye)
  const isOverdue = (task) => {
    if (!task.dueDate || task.isComplete) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
  };

  // 🌟 Dabbe par click karne ka logic
  const handleBarClick = (ganttTask) => {
    const originalTask = tasks.find(t => t._id === ganttTask.id);
    if (originalTask) {
      setSelectedTaskDetails(originalTask); 
    }
  };

  const getGanttTasks = () => {
    const projectTasks = tasks.filter(t => t.workspace === activeWorkspace);
    if (projectTasks.length === 0) return [];

    return projectTasks.map((task) => {
      const targetDate = task.dueDate 
        ? new Date(task.dueDate) 
        : (task.date ? new Date(task.date) : new Date());

      const start = new Date(targetDate);
      start.setHours(0, 0, 0, 0); 

      const end = new Date(targetDate);
      end.setHours(23, 59, 59, 999); 

      return {
        start: start,
        end: end,
        name: task.title, 
        id: task._id,
        type: 'task',
        progress: task.isComplete ? 100 : (task.status === "In Progress" ? 50 : 0),
        isDisabled: true, 
        fontSize: "0px", 
        styles: { 
          progressColor: task.isComplete ? '#10b981' : '#8b5cf6', 
          progressSelectedColor: '#ff9e0f' 
        }
      };
    });
  };

  const formattedGanttTasks = getGanttTasks();

  if (isLoading) {
    return (
      <div className={`flex justify-center items-center h-full ${theme === "dark" ? "text-white" : "text-slate-800"}`}>
        <h2 className="text-2xl font-bold animate-pulse">Loading Timeline... ⏳</h2>
      </div>
    );
  }

  return (
    <div className={`w-full min-h-screen p-8 transition-all duration-500 overflow-x-hidden ${theme === "dark" ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-800"}`}>
      
      {/* 🌟 HEADER & CONTROLS */}
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Project Activities
          </h1>
          <p className={`mt-2 text-lg ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
            Visual timeline and Gantt chart for your projects.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Workspace Switcher */}
          <select 
            value={activeWorkspace} 
            onChange={(e) => setActiveWorkspace(e.target.value)}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold outline-none border-2 cursor-pointer transition-all ${theme === "dark" ? "bg-slate-800 border-indigo-500/50 text-indigo-400" : "bg-white border-indigo-200 text-indigo-700"}`}
          >
            <option value="" disabled>Select Project...</option>
            {workspaces.map(ws => (
              <option key={ws._id} value={ws._id}>🏢 {ws.name}</option>
            ))}
          </select>

          {/* Timeline View Switcher */}
          <select 
            value={viewMode} 
            onChange={(e) => setViewMode(e.target.value)}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold outline-none border-2 cursor-pointer transition-all ${theme === "dark" ? "bg-slate-800 border-slate-600 text-slate-300" : "bg-white border-slate-200 text-slate-600"}`}
          >
            <option value={ViewMode.Day}>📅 Day View</option>
            <option value={ViewMode.Week}>🗓️ Week View</option>
            <option value={ViewMode.Month}>🈷️ Month View</option>
          </select>
        </div>
      </div>

      <style>{`
        g[tabindex="0"] text {
          display: none !important;
        }
      `}</style>

      {/* 🌟 GANTT CHART SECTION */}
      <div className={`p-6 rounded-3xl shadow-xl border overflow-x-auto ${theme === "dark" ? "bg-slate-800 border-slate-700" : "bg-white border-slate-100"}`}>
        {workspaces.length === 0 ? (
          <div className="text-center py-10">
            <h2 className="text-xl font-bold text-slate-500">Koi Project nahi hai! Pehle project banao.</h2>
          </div>
        ) : formattedGanttTasks.length === 0 ? (
          <div className="text-center py-10">
            <h2 className="text-xl font-bold text-slate-500">Is project mein koi tasks nahi hain!</h2>
            <p className="text-sm mt-2 text-slate-400">Task add karo jinki Due Date set ho, tabhi timeline banegi.</p>
          </div>
        ) : (
          <div className="gantt-container custom-scrollbar">
            {/* 🔥 YAHAN CLICK HANDLER LAGA DIYA */}
            <Gantt
              tasks={formattedGanttTasks}
              viewMode={viewMode}
              onClick={handleBarClick} 
              listCellWidth={theme === "dark" ? "" : "155px"}
              columnWidth={viewMode === ViewMode.Month ? 150 : 60}
              barCornerRadius={8}
              barFill={70}
              rowHeight={50}
            />
          </div>
        )}
      </div>

      {/* 🌟 VIP TASK DETAILS MODAL (POPUP) */}
      {selectedTaskDetails && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className={`relative w-full max-w-lg p-8 rounded-[2rem] shadow-2xl transition-all border-t-4 ${theme === "dark" ? "bg-slate-800/95 border-indigo-500 text-white shadow-indigo-500/20" : "bg-white/95 border-indigo-600 text-slate-800 shadow-indigo-500/30"}`}>
            
            {/* Close Button */}
            <button 
              onClick={() => setSelectedTaskDetails(null)} 
              className="absolute top-5 right-6 text-slate-400 hover:text-rose-500 text-3xl font-black transition-transform hover:scale-110 outline-none"
            >
              &times;
            </button>
            
            {/* 🚨 Overdue Badge */}
            {isOverdue(selectedTaskDetails) && (
               <div className="mb-4 mr-2 inline-block px-4 py-1.5 bg-rose-500/10 border border-rose-500/50 text-rose-500 text-xs font-black rounded-full uppercase tracking-widest shadow-sm">
                 🚨 Overdue Task
               </div>
            )}
            
            {/* ✅ Completed Badge */}
            {selectedTaskDetails.isComplete && (
               <div className="mb-4 mr-2 inline-block px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/50 text-emerald-600 dark:text-emerald-400 text-xs font-black rounded-full uppercase tracking-widest shadow-sm">
                 ✅ Completed
               </div>
            )}

            {/* Title & Description */}
            <h3 className={`text-3xl font-black mb-3 pr-8 leading-tight ${selectedTaskDetails.isComplete ? "line-through opacity-70" : ""}`}>
              {selectedTaskDetails.title}
            </h3>
            <p className={`text-sm mb-8 leading-relaxed ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
              {selectedTaskDetails.description || "No description provided for this task."}
            </p>

            {/* 📊 Details Grid */}
            <div className="grid grid-cols-2 gap-4">
               {/* Due Date */}
               <div className={`p-5 rounded-2xl flex flex-col justify-center items-start border ${theme === "dark" ? "bg-slate-900/50 border-slate-700" : "bg-slate-50 border-slate-200 shadow-sm"}`}>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase mb-1 tracking-wider">Due Date</p>
                  <p className="font-bold text-sm">
                    📅 {selectedTaskDetails.dueDate ? new Date(selectedTaskDetails.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric'}) : "No Date Set"}
                  </p>
               </div>
               
               {/* Priority */}
               <div className={`p-5 rounded-2xl flex flex-col justify-center items-start border ${theme === "dark" ? "bg-slate-900/50 border-slate-700" : "bg-slate-50 border-slate-200 shadow-sm"}`}>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase mb-1 tracking-wider">Priority Level</p>
                  <p className={`font-bold text-sm ${selectedTaskDetails.priority === 'High' ? 'text-rose-500' : selectedTaskDetails.priority === 'Low' ? 'text-emerald-500' : 'text-amber-500'}`}>
                    🔥 {selectedTaskDetails.priority || "Medium"}
                  </p>
               </div>
               
               {/* Status */}
               <div className={`p-5 rounded-2xl flex flex-col justify-center items-start border ${theme === "dark" ? "bg-slate-900/50 border-slate-700" : "bg-slate-50 border-slate-200 shadow-sm"}`}>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase mb-1 tracking-wider">Current Status</p>
                  <p className="font-bold text-sm">
                    {selectedTaskDetails.status === "Done" ? "✅ Done" : selectedTaskDetails.status === "In Progress" ? "⏳ In Progress" : "📝 To Do"}
                  </p>
               </div>
               
               {/* Category */}
               <div className={`p-5 rounded-2xl flex flex-col justify-center items-start border ${theme === "dark" ? "bg-slate-900/50 border-slate-700" : "bg-slate-50 border-slate-200 shadow-sm"}`}>
                  <p className="text-[10px] text-slate-400 font-extrabold uppercase mb-1 tracking-wider">Category</p>
                  <p className="font-bold text-sm">
                    {selectedTaskDetails.tag === 'Work' ? '💼' : selectedTaskDetails.tag === 'Personal' ? '🏠' : '📂'} {selectedTaskDetails.tag || "General"}
                  </p>
               </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Activities;