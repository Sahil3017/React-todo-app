import { useState, useRef, useEffect, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeContext";
import toast from "react-hot-toast";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css'; // default CSS

function Home() {
  const [todolist, setTodolist] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const location = useLocation(); 
  
  // 🌟 FIX: Page load hote hi turant ID pakdo
  const [activeWorkspace, setActiveWorkspace] = useState(() => {
    return location.state?.selectedWorkspace || null;
  });

  // Toggle between "list" and "board" view
  const [viewMode, setViewMode] = useState("list");

  // --- FORM STATES ---
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("General");

  // --- FILTER STATES ---
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");
  const [filterCategory, setFilterCategory] = useState("All");
  const [smartFilter, setSmartFilter] = useState("All");

  // --- DRAG & DROP REFS ---
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);

  // --- CALENDAR WIDGET STATES & LOGIC ---
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);

  // Check if a task exists on a specific date (for highlighting)
  const hasTaskOnDate = (date) => {
    return todolist.some(task => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate.getDate() === date.getDate() &&
             taskDate.getMonth() === date.getMonth() &&
             taskDate.getFullYear() === date.getFullYear();
    });
  };

  // Filter tasks for the selected date
  const selectedDateTasks = todolist.filter(task => {
    if (!task.dueDate) return false;
    const taskDate = new Date(task.dueDate);
    return taskDate.getDate() === calendarDate.getDate() &&
           taskDate.getMonth() === calendarDate.getMonth() &&
           taskDate.getFullYear() === calendarDate.getFullYear();
  });

  // --- WORKSPACE STATES & LOGIC ---
  const [workspaces, setWorkspaces] = useState([]);

  // --- MANAGE PROJECT & INVITE STATES ---
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Viewer");

  const [showManageModal, setShowManageModal] = useState(false);
  const [editWorkspaceName, setEditWorkspaceName] = useState("");
  // --- CREATE PROJECT STATES ---
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");

  // Fetch all workspaces from backend
  const fetchWorkspaces = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/workspace/fetchall", {
        method: "GET",
        headers: { "auth-token": localStorage.getItem("token") },
      });
      if (response.ok) {
        const data = await response.json();
        setWorkspaces(data);
      }
    } catch (error) {
      console.error("Workspaces are unable to load:", error);
    }
  };

  // 🌟 Premium Create Workspace Function
  const handleCreateWorkspace = async (e) => {
    e.preventDefault(); // Page reload hone se rokna
    if (!newWorkspaceName || newWorkspaceName.trim() === "") return;

    const toastId = toast.loading("Project ban raha hai... ⏳");

    try {
      const response = await fetch("http://localhost:5000/api/workspace/create", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("token") 
        },
        body: JSON.stringify({ name: newWorkspaceName })
      });
      
      if (response.ok) {
        const newWs = await response.json();
        setWorkspaces([newWs, ...workspaces]);
        setActiveWorkspace(newWs._id); 
        
        // Modal band karo aur input clear karo
        setShowCreateModal(false);
        setNewWorkspaceName("");
        toast.success(`'${newWorkspaceName}' ready hai! 🎉`, { id: toastId });
      } else {
        toast.error("Error aagaya bhai!", { id: toastId });
      }
    } catch (error) {
      toast.error("Server connection failed!", { id: toastId });
    }
  };

  // 🌟 Invite a team member to the workspace
  const handleInviteFriend = async (e) => {
    e.preventDefault();
    if (!activeWorkspace) return;

    const toastId = toast.loading("Searching for user... ⏳");

    try {
      const response = await fetch(`http://localhost:5000/api/workspace/addmember/${activeWorkspace}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("token"),
        },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });

      if (response.ok) {
        toast.success(`New ${inviteRole} added successfully! 🎉`, { id: toastId });
        setShowInviteModal(false); 
        setInviteEmail(""); 
      } else {
        const errorText = await response.text();
        toast.error(`Error: ${errorText}`, { id: toastId }); 
      }
    } catch (error) {
      toast.error("Failed to connect to the server!", { id: toastId });
    }
  };

  // 🌟 Update Workspace Name
  const handleUpdateWorkspace = async (e) => {
    e.preventDefault();
    if (!activeWorkspace || !editWorkspaceName.trim()) return;
    
    const toastId = toast.loading("Updating project name... ⏳");
    try {
      const response = await fetch(`http://localhost:5000/api/workspace/update/${activeWorkspace}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("token"),
        },
        body: JSON.stringify({ name: editWorkspaceName }),
      });

      if (response.ok) {
        // Update the name in the dropdown immediately
        setWorkspaces(workspaces.map(ws => 
          ws._id === activeWorkspace ? { ...ws, name: editWorkspaceName } : ws
        ));
        toast.success("Project name updated! 🎉", { id: toastId });
        setShowManageModal(false);
      } else {
        const errorText = await response.text();
        toast.error(`Error: ${errorText}`, { id: toastId });
      }
    } catch (error) {
      toast.error("Server connection failed!", { id: toastId });
    }
  };

  // 🌟 Delete Workspace (Danger Zone)
  const handleDeleteWorkspace = async () => {
    const confirmDelete = window.confirm("⚠️ WARNING: Are you sure you want to permanently delete this project and ALL its tasks?");
    if (!confirmDelete) return;

    const toastId = toast.loading("Deleting project... 🚀");
    try {
      const response = await fetch(`http://localhost:5000/api/workspace/delete/${activeWorkspace}`, {
        method: "DELETE",
        headers: { "auth-token": localStorage.getItem("token") },
      });

      if (response.ok) {
        // Remove project from state and switch back to 'Personal'
        setWorkspaces(workspaces.filter(ws => ws._id !== activeWorkspace));
        setActiveWorkspace(null); 
        setShowManageModal(false);
        toast.success("Project and tasks permanently deleted! 🗑️", { id: toastId });
        fetchTasks(); // Refresh tasks list
      } else {
        const errorText = await response.text();
        toast.error(`Error: ${errorText}`, { id: toastId });
      }
    } catch (error) {
      toast.error("Server connection failed!", { id: toastId });
    }
  };

  // Fetch tasks from Database
  const fetchTasks = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/tasks/fetchalltasks", {
        method: "GET",
        headers: { "auth-token": localStorage.getItem("token") },
      });
      
      if (!response.ok && response.status !== 401) throw new Error("Server not ready");

      const data = await response.json();
      if (Array.isArray(data)) {
        setTodolist(data);
        // Minimum delay so the smooth loading screen is visible
        setTimeout(() => setIsLoading(false), 800); 
      } else if (response.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } catch (error) {
      console.error("Waiting for database connection...", error);
      setTimeout(fetchTasks, 3000); 
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
    else fetchTasks();
    fetchWorkspaces();
  }, []);
  
  // 🌟 NAYA MAGIC: Agar Projects page se koi ID aayi hai, toh seedha wahi project select karo!
  useEffect(() => {
    if (location.state && location.state.selectedWorkspace) {
      setActiveWorkspace(location.state.selectedWorkspace);
    }
  }, [location.state]); // Jab bhi naya state aayega, ye chalega

  // Save new task
  let saveToDoList = async (event) => {
    event.preventDefault();

    if (title.trim() === "" || description.trim() === "") {
      return toast.error("Please add a title and description!");
    }

    try {
      const response = await fetch("http://localhost:5000/api/tasks/addtask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("token"),
        },
        body: JSON.stringify({
          title: title,
          description: description,
          dueDate: dueDate || null,
          priority: priority,
          tag: category,
          workspace: activeWorkspace,
        }),
      });

      const savedTask = await response.json();

      if (response.ok) {
        setTodolist([savedTask, ...todolist]);
        setTitle("");
        setDescription("");
        setDueDate("");
        setPriority("Medium");
        setCategory("General");
        toast.success("Task added successfully! 🎯");
      } else {
        toast.error(savedTask.error || "Failed to add task");
      }
    } catch (error) {
      console.error(error);
      toast.error("Server Error!");
    }
  };

  // Drag and drop sorting logic
  const handleSort = () => {
    let _todolist = [...todolist];
    const draggedItemContent = _todolist.splice(dragItem.current, 1)[0];
    _todolist.splice(dragOverItem.current, 0, draggedItemContent);
    dragItem.current = null;
    dragOverItem.current = null;
    setTodolist(_todolist);
  };

  // --- PROCESSING TASKS (Filter & Sort) ---
  
  // 🌟 BULLETPROOF SMART FILTER: Yeh exact ID aur missing IDs dono ko theek se handle karega
  const currentWorkspaceTasks = todolist.filter(task => {
    if (activeWorkspace) {
      // Safe check: Backend se task.workspace as string aa raha hai ya object, dono ko handle karo
      let taskWsId = task.workspace;
      if (task.workspace && typeof task.workspace === 'object') {
        taskWsId = task.workspace._id;
      }
      // Strict ID comparison
      return taskWsId && String(taskWsId) === String(activeWorkspace);
    }
    
    // Agar "Personal Tasks" select hai (activeWorkspace is null), toh jin tasks me workspace nahi hai wo dikhao
    return !task.workspace || task.workspace === "personal" || task.workspace === "";
  });

  // 2. Apply search and filters on the workspace tasks
  const processedTasks = currentWorkspaceTasks
    .filter((task) => {
      // Safety Check: Prevent crash if title/desc is null
      const safeTitle = task.title || "";
      const safeDesc = task.description || "";

      const matchesSearch = 
        safeTitle.toLowerCase().includes(searchQuery.toLowerCase()) || 
        safeDesc.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = filterStatus === "All" ? true : filterStatus === "Completed" ? task.isComplete : !task.isComplete; 
      const taskCategory = task.tag || "General";
      const matchesCategory = filterCategory === "All" ? true : taskCategory === filterCategory;

      let matchesSmartFilter = true;
      if (smartFilter !== "All") {
        if (!task.dueDate) {
          matchesSmartFilter = false; 
        } else {
          const today = new Date(); today.setHours(0, 0, 0, 0);
          const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1); 
          const taskDate = new Date(task.dueDate); taskDate.setHours(0, 0, 0, 0);

          if (smartFilter === "Today") matchesSmartFilter = taskDate.getTime() === today.getTime();
          else if (smartFilter === "Upcoming") matchesSmartFilter = taskDate.getTime() >= tomorrow.getTime();
          else if (smartFilter === "Overdue") matchesSmartFilter = taskDate.getTime() < today.getTime() && !task.isComplete;
        }
      }

      return matchesSearch && matchesStatus && matchesCategory && matchesSmartFilter;
    })
    .sort((a, b) => {
      if (sortBy === "Newest") return new Date(b.date) - new Date(a.date);
      if (sortBy === "Oldest") return new Date(a.date) - new Date(b.date);
      if (sortBy === "DueDate") {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (sortBy === "Priority") {
        const priorityValue = { "High": 3, "Medium": 2, "Low": 1 };
        const pA = priorityValue[a.priority || "Medium"];
        const pB = priorityValue[b.priority || "Medium"];
        return pB - pA;
      }
      return 0;
    });

  // --- LOADING SCREEN ---
  if (isLoading) {
    return (
      <div className={`w-full min-h-screen flex flex-col items-center justify-center transition-all ${theme === "dark" ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-800"}`}>
        <div className="relative flex justify-center items-center">
          <div className="absolute animate-ping inline-flex h-20 w-20 rounded-full bg-indigo-400 opacity-75"></div>
          <div className="relative inline-flex rounded-full h-16 w-16 bg-indigo-500 items-center justify-center">
            <span className="text-2xl">⏳</span>
          </div>
        </div>
        <h2 className="mt-8 text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent animate-pulse">
          Waking up the Database...
        </h2>
        <p className={`mt-2 text-sm ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
          Please wait, connecting to secure server.
        </p>
      </div>
    );
  }

  return (
    <div className={`font-sans flex flex-col items-center py-10 px-4 sm:px-6 lg:px-8 ${theme === "dark" ? "text-slate-100" : "text-slate-800"}`}>
      
      {/* 🌟 DYNAMIC WIDTH LOGIC: List mode -> max-w-2xl, Board mode -> max-w-6xl */}
      <div className={`w-full ${viewMode === "board" ? "max-w-6xl" : "max-w-2xl"} rounded-3xl shadow-2xl overflow-hidden transition-all duration-700 ${theme === "dark" ? "bg-slate-800/80 border border-slate-700 shadow-slate-900/50" : "bg-white border border-slate-100 shadow-slate-200/50"}`}>
        <div className={`px-8 py-6 flex justify-between items-center border-b ${theme === "dark" ? "border-slate-700" : "border-slate-100"}`}>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            ToDo App.
          </h1>
          
          {/* 🌟 WORKSPACE SWITCHER & SETTINGS */}
          <div className="flex items-center gap-2 sm:gap-3">
            <select 
              value={activeWorkspace || "personal"} 
              onChange={(e) => setActiveWorkspace(e.target.value === "personal" ? null : e.target.value)}
              className={`px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-sm font-bold outline-none border-2 cursor-pointer transition-all ${theme === "dark" ? "bg-slate-900 border-indigo-500/50 text-indigo-400" : "bg-indigo-50 border-indigo-200 text-indigo-700"}`}
            >
              <option value="personal">👤 Personal Tasks</option>
              {workspaces.map(ws => (
                <option key={ws._id} value={ws._id}>🏢 {ws.name}</option>
              ))}
            </select>
            
            {/* 🌟 CREATE PROJECT BUTTON */}
            <button 
              onClick={() => setShowCreateModal(true)}
              className={`p-2 rounded-xl border-2 transition-all hover:-translate-y-0.5 ${theme === "dark" ? "border-slate-600 hover:border-indigo-400 text-slate-300" : "border-slate-200 hover:border-indigo-400 text-slate-600"}`}
              title="Create New Workspace"
            >
              ➕
            </button> 

            {/* 🌟 Invite Member Button */}
            {activeWorkspace && (
              <button 
                onClick={() => setShowInviteModal(true)}
                className="px-3 py-2 sm:px-4 sm:py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-all shadow-md"
                title="Invite Member"
              >
                👥 <span className="hidden sm:inline">Invite</span>
              </button>
            )}

            {/* 🌟 Manage Project Settings Button */}
            {activeWorkspace && (
              <button 
                onClick={() => {
                  const currentWs = workspaces.find(w => w._id === activeWorkspace);
                  setEditWorkspaceName(currentWs ? currentWs.name : "");
                  setShowManageModal(true);
                }}
                className={`p-2 rounded-xl border-2 transition-all hover:-translate-y-0.5 ${theme === "dark" ? "border-slate-600 hover:border-indigo-400 text-slate-300" : "border-slate-200 hover:border-indigo-400 text-slate-600"}`}
                title="Project Settings"
              >
                ⚙️
              </button>
            )}
          </div>
        </div>

        <div className="p-8">
          {/* --- ADD TASK FORM --- */}
          <form onSubmit={saveToDoList} className="flex flex-col gap-4 mb-8">
            <input
              type="text"
              placeholder="Task Title (e.g., Learn React)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full px-6 py-3 rounded-xl text-lg outline-none transition-all border-2 ${theme === "dark" ? "bg-slate-900/50 border-slate-700 focus:border-indigo-500 text-white" : "bg-slate-50 border-slate-200 focus:border-indigo-400 text-slate-800"}`}
            />

            <input
              type="text"
              placeholder="Description (e.g., Watch tutorial and practice)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full px-6 py-3 rounded-xl text-md outline-none transition-all border-2 ${theme === "dark" ? "bg-slate-900/50 border-slate-700 focus:border-indigo-500 text-white" : "bg-slate-50 border-slate-200 focus:border-indigo-400 text-slate-800"}`}
            />

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="text-xs font-semibold text-slate-500 ml-2 mb-1 block">Category</label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl text-sm outline-none border transition-all cursor-pointer ${theme === "dark" ? "bg-slate-900/50 border-slate-700 focus:border-indigo-500 text-white" : "bg-white border-slate-200 focus:border-indigo-400 text-slate-800"}`}
                >
                  <option value="General">📂 General</option>
                  <option value="Work">💼 Work</option>
                  <option value="Personal">🏠 Personal</option>
                  <option value="Shopping">🛒 Shopping</option>
                  <option value="Health">❤️ Health</option>
                </select>
              </div>

              <div className="flex-1">
                <label className="text-xs font-semibold text-slate-500 ml-2 mb-1 block">Deadline</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl text-sm outline-none transition-all border-2 ${theme === "dark" ? "bg-slate-900/50 border-slate-700 focus:border-indigo-500 text-white cursor-pointer" : "bg-slate-50 border-slate-200 focus:border-indigo-400 text-slate-800 cursor-pointer"}`}
                />
              </div>

              <div className="flex-1">
                <label className="text-xs font-semibold text-slate-500 ml-2 mb-1 block">Priority</label>
                <div className="flex gap-1 h-[46px]">
                  <button type="button" onClick={() => setPriority("Low")} className={`flex-1 rounded-xl text-xs font-bold transition-all border-2 ${priority === "Low" ? "bg-emerald-100 border-emerald-500 text-emerald-700" : "bg-transparent border-slate-200 text-slate-400"}`}>Low</button>
                  <button type="button" onClick={() => setPriority("Medium")} className={`flex-1 rounded-xl text-xs font-bold transition-all border-2 ${priority === "Medium" ? "bg-amber-100 border-amber-500 text-amber-700" : "bg-transparent border-slate-200 text-slate-400"}`}>Med</button>
                  <button type="button" onClick={() => setPriority("High")} className={`flex-1 rounded-xl text-xs font-bold transition-all border-2 ${priority === "High" ? "bg-rose-100 border-rose-500 text-rose-700" : "bg-transparent border-slate-200 text-slate-400"}`}>High</button>
                </div>
              </div>
            </div>
            
            <button className="w-full px-8 py-4 mt-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl text-lg shadow-lg transition-all hover:-translate-y-1">
              Add Task
            </button>
          </form>

          {/* --- TOGGLE CALENDAR BUTTON --- */}
          <div className="w-full flex justify-center mb-6">
            <button
              type="button"
              onClick={() => setShowCalendar(!showCalendar)}
              className={`px-6 py-2.5 rounded-full font-bold flex items-center gap-2 transition-all shadow-md border-2 ${
                theme === "dark"
                  ? "bg-slate-800 text-indigo-400 border-slate-700 hover:bg-slate-700 hover:border-indigo-500"
                  : "bg-white text-indigo-600 border-indigo-100 hover:bg-indigo-50 hover:border-indigo-300"
              }`}
            >
              📅 {showCalendar ? "Hide Calendar View 🔼" : "Find Tasks by Date 🔽"}
            </button>
          </div>

          {/* --- INTERACTIVE CALENDAR WIDGET --- */}
          {showCalendar && (
            <div className={`mb-8 p-6 rounded-2xl border-2 transition-all animate-fade-in-down ${theme === "dark" ? "bg-slate-900/30 border-slate-700/50" : "bg-slate-50 border-slate-100"}`}>
              <div className="flex flex-col md:flex-row gap-8 items-start">
                
                {/* Left Side: Calendar Component */}
                <div className="w-full md:w-auto custom-calendar-wrapper">
                  <Calendar 
                    onChange={setCalendarDate} 
                    value={calendarDate} 
                    className={`rounded-xl border-none shadow-sm p-2 ${theme === "dark" ? "bg-slate-800 text-white" : "bg-white text-slate-800"}`}
                    tileClassName={({ date, view }) => {
                      if (view === 'month' && hasTaskOnDate(date)) {
                        return 'bg-indigo-100 text-indigo-700 font-extrabold rounded-lg dark:bg-indigo-500/30 dark:text-indigo-300';
                      }
                      return null;
                    }}
                  />
                </div>

                {/* Right Side: Selected Date Tasks Display */}
                <div className="flex-1 w-full">
                  <h3 className={`text-lg font-bold mb-3 flex items-center gap-2 ${theme === "dark" ? "text-slate-200" : "text-slate-700"}`}>
                    📅 Tasks for {calendarDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </h3>
                  
                  <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-2">
                    {selectedDateTasks.length === 0 ? (
                      <p className="text-sm text-slate-400 italic">There are no tasks for this date! ☕</p>
                    ) : (
                      selectedDateTasks.map(task => (
                        <div key={task._id} className={`p-3 rounded-lg border-l-4 flex justify-between items-center ${
                          task.isComplete 
                            ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10" 
                            : "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/10"
                        }`}>
                          <div>
                            <p className={`font-bold text-sm ${task.isComplete ? "line-through text-slate-400" : (theme === "dark" ? "text-slate-200" : "text-slate-800")}`}>
                              {task.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate max-w-[180px] sm:max-w-xs">{task.description}</p>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-1 rounded ${task.status === "Done" ? "bg-emerald-100 text-emerald-700" : task.status === "In Progress" ? "bg-purple-100 text-purple-700" : "bg-slate-200 text-slate-700"}`}>
                            {task.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- SMART LISTS VIP FILTERS --- */}
          <div className="flex flex-wrap gap-3 mb-6">
            <button onClick={() => setSmartFilter("All")} className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${smartFilter === "All" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30" : theme === "dark" ? "bg-slate-800 text-slate-400 hover:bg-slate-700" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}>📋 All Tasks</button>
            <button onClick={() => setSmartFilter("Today")} className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${smartFilter === "Today" ? "bg-blue-500 text-white shadow-lg shadow-blue-500/30" : theme === "dark" ? "bg-slate-800 text-slate-400 hover:bg-slate-700" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}>📅 Today</button>
            <button onClick={() => setSmartFilter("Upcoming")} className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${smartFilter === "Upcoming" ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30" : theme === "dark" ? "bg-slate-800 text-slate-400 hover:bg-slate-700" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}>🚀 Upcoming</button>
            <button onClick={() => setSmartFilter("Overdue")} className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${smartFilter === "Overdue" ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30" : theme === "dark" ? "bg-slate-800 text-slate-400 hover:bg-slate-700" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}>🚨 Overdue</button>
          </div>

          {/* --- VIEW TOGGLE BUTTONS --- */}
          <div className="flex justify-end gap-2 mb-6">
            <button onClick={() => setViewMode("list")} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === "list" ? "bg-indigo-600 text-white" : theme === "dark" ? "bg-slate-800 text-slate-400 hover:bg-slate-700" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}>📄 List View</button>
            <button onClick={() => setViewMode("board")} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === "board" ? "bg-indigo-600 text-white" : theme === "dark" ? "bg-slate-800 text-slate-400 hover:bg-slate-700" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}>📋 Board View</button>
          </div>

          {/* --- SEARCH & FILTER BAR --- */}
          <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 p-4 rounded-2xl border-2 transition-all ${theme === "dark" ? "bg-slate-900/30 border-slate-700/50" : "bg-slate-50 border-slate-100"}`}>
            <input type="text" placeholder="🔍 Search tasks..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`px-4 py-2.5 rounded-xl text-sm outline-none border transition-all ${theme === "dark" ? "bg-slate-800 border-slate-600 focus:border-indigo-500 text-white" : "bg-white border-slate-200 focus:border-indigo-400 text-slate-800"}`} />
            
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className={`px-4 py-2.5 rounded-xl text-sm outline-none border transition-all cursor-pointer ${theme === "dark" ? "bg-slate-800 border-slate-600 focus:border-indigo-500 text-white" : "bg-white border-slate-200 focus:border-indigo-400 text-slate-800"}`}>
              <option value="All">All Categories</option>
              <option value="Work">💼 Work</option>
              <option value="Personal">🏠 Personal</option>
              <option value="Shopping">🛒 Shopping</option>
              <option value="Health">❤️ Health</option>
              <option value="General">📂 General</option>
            </select>
            
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={`px-4 py-2.5 rounded-xl text-sm outline-none border transition-all cursor-pointer ${theme === "dark" ? "bg-slate-800 border-slate-600 focus:border-indigo-500 text-white" : "bg-white border-slate-200 focus:border-indigo-400 text-slate-800"}`}>
              <option value="All">All Tasks</option>
              <option value="Pending">⏳ Pending</option>
              <option value="Completed">✅ Completed</option>
            </select>
            
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={`px-4 py-2.5 rounded-xl text-sm outline-none border transition-all cursor-pointer ${theme === "dark" ? "bg-slate-800 border-slate-600 focus:border-indigo-500 text-white" : "bg-white border-slate-200 focus:border-indigo-400 text-slate-800"}`}>
              <option value="Newest">Sort: Newest First</option>
              <option value="Oldest">Sort: Oldest First</option>
              <option value="Priority">Sort: 🔥 Priority</option>
              <option value="DueDate">Sort: 📅 Due Date</option>
            </select>
          </div>

          {/* --- TASK LIST DISPLAY --- */}
          <div className="space-y-3">
            {processedTasks.length === 0 ? (
              <div className={`text-center py-12 rounded-xl border-2 border-dashed ${theme === "dark" ? "border-slate-700 text-slate-500" : "border-slate-200 text-slate-400"}`}>
                <p className="text-lg font-medium">No tasks found. Add one above!</p>
              </div>
            ) : viewMode === "list" ? (
              <ul>
                {processedTasks.map((task, index) => (
                  <ToDoListItems
                    key={task._id}
                    task={task}
                    index={index}
                    todolist={todolist}
                    setTodolist={setTodolist}
                    theme={theme}
                    dragItem={dragItem}
                    dragOverItem={dragOverItem}
                    handleSort={handleSort}
                  />
                ))}
              </ul>
            ) : (
              <KanbanBoard 
                tasks={processedTasks} 
                setTodolist={setTodolist} 
                todolist={todolist} 
                theme={theme} 
              />
            )}
          </div>
        </div>
      </div>

      {/* 🌟 CREATE PROJECT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className={`w-full max-w-md p-6 rounded-2xl shadow-2xl ${theme === "dark" ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"}`}>
            
            <div className="flex justify-between items-center mb-6">
              <h3 className={`text-xl font-extrabold ${theme === "dark" ? "text-white" : "text-slate-800"}`}>
                🚀 Create New Project
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-rose-500 font-bold text-xl">&times;</button>
            </div>

            <form onSubmit={handleCreateWorkspace} className="flex flex-col gap-4">
              <div>
                <label className={`block text-sm font-bold mb-1 ${theme === "dark" ? "text-slate-300" : "text-slate-600"}`}>Project Name</label>
                <input 
                  type="text" 
                  required
                  autoFocus
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  placeholder="e.g. Website Redesign"
                  className={`w-full p-3 rounded-xl border-2 outline-none transition-all ${theme === "dark" ? "bg-slate-700 border-slate-600 text-white focus:border-indigo-500" : "bg-slate-50 border-slate-200 focus:border-indigo-500"}`}
                />
              </div>
              
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 py-3 rounded-xl font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md">Create Project ✨</button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* 🌟 INVITE TEAM MEMBER MODAL */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className={`w-full max-w-md p-6 rounded-2xl shadow-2xl ${theme === "dark" ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"}`}>
            <h3 className={`text-xl font-extrabold mb-4 ${theme === "dark" ? "text-white" : "text-slate-800"}`}>
              Invite Team Member 🤝
            </h3>
            <form onSubmit={handleInviteFriend} className="flex flex-col gap-4">
              <div>
                <label className={`block text-sm font-bold mb-1 ${theme === "dark" ? "text-slate-300" : "text-slate-600"}`}>Email Address</label>
                <input 
                  type="email" 
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="e.g. colleague@company.com"
                  className={`w-full p-3 rounded-xl border-2 outline-none transition-all ${theme === "dark" ? "bg-slate-700 border-slate-600 text-white focus:border-indigo-500" : "bg-slate-50 border-slate-200 focus:border-indigo-500"}`}
                />
              </div>
              <div>
                <label className={`block text-sm font-bold mb-1 ${theme === "dark" ? "text-slate-300" : "text-slate-600"}`}>Role / Permission</label>
                <select 
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className={`w-full p-3 rounded-xl border-2 outline-none transition-all cursor-pointer ${theme === "dark" ? "bg-slate-700 border-slate-600 text-white focus:border-indigo-500" : "bg-slate-50 border-slate-200 focus:border-indigo-500"}`}
                >
                  <option value="Viewer">👀 Viewer (Read Only)</option>
                  <option value="Editor">✍️ Editor (Add/Edit Tasks)</option>
                </select>
              </div>
              
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => setShowInviteModal(false)} className="flex-1 py-3 rounded-xl font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md">Send Invite 🚀</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🌟 MANAGE PROJECT (SETTINGS) MODAL */}
      {showManageModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className={`w-full max-w-md p-6 rounded-2xl shadow-2xl ${theme === "dark" ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"}`}>
            
            <div className="flex justify-between items-center mb-6">
              <h3 className={`text-xl font-extrabold ${theme === "dark" ? "text-white" : "text-slate-800"}`}>
                ⚙️ Project Settings
              </h3>
              <button onClick={() => setShowManageModal(false)} className="text-slate-400 hover:text-rose-500 font-bold text-xl">&times;</button>
            </div>

            {/* UPDATE NAME FORM */}
            <form onSubmit={handleUpdateWorkspace} className="flex flex-col gap-3 mb-6">
              <label className={`block text-sm font-bold ${theme === "dark" ? "text-slate-300" : "text-slate-600"}`}>Rename Project</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  required
                  value={editWorkspaceName}
                  onChange={(e) => setEditWorkspaceName(e.target.value)}
                  className={`flex-1 p-3 rounded-xl border-2 outline-none transition-all ${theme === "dark" ? "bg-slate-700 border-slate-600 text-white focus:border-indigo-500" : "bg-slate-50 border-slate-200 focus:border-indigo-500"}`}
                />
                <button type="submit" className="px-5 py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md">
                  Save
                </button>
              </div>
            </form>

            <hr className={`my-6 ${theme === "dark" ? "border-slate-700" : "border-slate-200"}`} />

            {/* DANGER ZONE (DELETE PROJECT) */}
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 dark:bg-rose-500/10 dark:border-rose-500/30">
              <h4 className="font-bold text-rose-600 dark:text-rose-400 mb-1">🚨 Danger Zone</h4>
              <p className="text-xs text-rose-500/80 dark:text-rose-400/80 mb-3">
                Deleting this project will permanently remove it along with all its associated tasks. This action cannot be undone.
              </p>
              <button 
                onClick={handleDeleteWorkspace}
                className="w-full py-2.5 rounded-lg font-bold bg-rose-500 hover:bg-rose-600 text-white transition-all shadow-md"
              >
                🗑️ Delete Project Forever
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// ==========================================
// CHILD COMPONENT: Individual Task Item
// ==========================================
function ToDoListItems({ task, index, todolist, setTodolist, theme, dragItem, dragOverItem, handleSort }) {
  const [isEditingPriority, setIsEditingPriority] = useState(false);
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [isEditingStatus, setIsEditingStatus] = useState(false);

  let deleteRow = async (e) => {
    e.stopPropagation();
    await fetch(`http://localhost:5000/api/tasks/deletetask/${task._id}`, {
      method: "DELETE",
      headers: { "auth-token": localStorage.getItem("token") },
    });
    setTodolist(todolist.filter((t) => t._id !== task._id));
  };

  let checkStatus = async () => {
    const newIsComplete = !task.isComplete;
    const newStatus = newIsComplete ? "Done" : "To Do";

    await fetch(`http://localhost:5000/api/tasks/updatetask/${task._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "auth-token": localStorage.getItem("token") },
      body: JSON.stringify({ isComplete: newIsComplete, status: newStatus }),
    });
    
    setTodolist(todolist.map((item) => 
      item._id === task._id ? { ...item, isComplete: newIsComplete, status: newStatus } : item
    ));
  };

  const updateTaskDetail = async (field, value) => {
    await fetch(`http://localhost:5000/api/tasks/updatetask/${task._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "auth-token": localStorage.getItem("token") },
      body: JSON.stringify({ [field]: value }), 
    });
    setTodolist(todolist.map((item) => item._id === task._id ? { ...item, [field]: value } : item));
    setIsEditingPriority(false);
    setIsEditingDate(false);
  };

  const changeStatus = async (newStatus) => {
    const isNowComplete = newStatus === "Done";
    await fetch(`http://localhost:5000/api/tasks/updatetask/${task._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "auth-token": localStorage.getItem("token") },
      body: JSON.stringify({ status: newStatus, isComplete: isNowComplete }),
    });
    setTodolist(todolist.map((item) =>
      item._id === task._id ? { ...item, status: newStatus, isComplete: isNowComplete } : item
    ));
    setIsEditingStatus(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('pdfFile', file);

    const toastId = toast.loading(`Uploading ${file.name}... ⏳`);

    try {
      const response = await fetch(`http://localhost:5000/api/tasks/upload/${task._id}`, {
        method: "POST",
        headers: { "auth-token": localStorage.getItem("token") }, 
        body: formData,
      });

      if (response.ok) {
        const updatedTask = await response.json();
        
        setTodolist(todolist.map((item) =>
          item._id === task._id ? { ...item, attachment: updatedTask.attachment } : item
        ));
        
        toast.success("PDF Attached successfully! 📎", { id: toastId });
        
      } else {
        const errorText = await response.text();
        toast.error(`Upload Failed: ${errorText}`, { id: toastId });
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Backend server error!", { id: toastId });
    }
  };

  const formattedDate = task.dueDate 
    ? new Date(task.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    : null;

  const priorityColors = {
    High: "bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-200 cursor-pointer dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30",
    Medium: "bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200 cursor-pointer dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30",
    Low: "bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200 cursor-pointer dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30"
  };

  return (
    <li
      draggable
      onDragStart={() => (dragItem.current = index)}
      onDragEnter={() => (dragOverItem.current = index)}
      onDragEnd={handleSort}
      onDragOver={(e) => e.preventDefault()}
      className={`group flex items-start justify-between p-4 mb-3 rounded-xl transition-all duration-300 border hover:shadow-md ${
        theme === "dark"
          ? task.isComplete ? "bg-slate-800/50 border-slate-700/50" : "bg-slate-700 border-slate-600 hover:bg-slate-600"
          : task.isComplete ? "bg-slate-50 border-slate-100" : "bg-white border-slate-200 hover:border-indigo-100"
      }`}
    >
      <div className="flex items-start gap-4 w-full pt-1">
        <div
          onClick={checkStatus}
          className={`flex-shrink-0 w-6 h-6 mt-1 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${task.isComplete ? "bg-green-500 border-green-500" : theme === "dark" ? "border-slate-500" : "border-slate-300"}`}
        >
          {task.isComplete && <span className="text-white text-xs font-bold">✓</span>}
        </div>
        
        <div className="flex flex-col w-full overflow-hidden">
          <span 
            onClick={checkStatus} 
            className={`text-lg font-bold truncate transition-all cursor-pointer ${task.isComplete ? "text-slate-400 line-through" : theme === "dark" ? "text-slate-200" : "text-slate-800"}`}
          >
            {task?.title}
          </span>
          
          <span className={`text-sm mt-1 truncate ${task.isComplete ? "text-slate-400/70" : "text-slate-500"}`}>
            {task?.description}
          </span>
          
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span className={`px-2.5 py-1 text-xs font-bold rounded-md border ${task.isComplete ? "opacity-50 grayscale" : "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30"}`}>
              {task?.tag === "Work" ? "💼" : task?.tag === "Personal" ? "🏠" : task?.tag === "Shopping" ? "🛒" : task?.tag === "Health" ? "❤️" : "📂"} {task?.tag || "General"}
            </span>

            {isEditingPriority ? (
              <div className="flex gap-1" onMouseLeave={() => setIsEditingPriority(false)}>
                <button onClick={() => updateTaskDetail('priority', 'Low')} className="px-2 py-1 text-[10px] font-bold rounded bg-emerald-100 text-emerald-700">Low</button>
                <button onClick={() => updateTaskDetail('priority', 'Medium')} className="px-2 py-1 text-[10px] font-bold rounded bg-amber-100 text-amber-700">Med</button>
                <button onClick={() => updateTaskDetail('priority', 'High')} className="px-2 py-1 text-[10px] font-bold rounded bg-rose-100 text-rose-700">High</button>
              </div>
            ) : (
              <span 
                onClick={() => setIsEditingPriority(true)}
                className={`px-2.5 py-1 text-xs font-bold rounded-md border ${task.isComplete ? "opacity-50 grayscale cursor-not-allowed" : priorityColors[task?.priority || "Medium"]}`}
              >
                {task?.priority || "Medium"} Priority ✎
              </span>
            )}

            {isEditingDate ? (
              <input 
                type="date" 
                autoFocus
                onBlur={() => setIsEditingDate(false)} 
                onChange={(e) => updateTaskDetail('dueDate', e.target.value)}
                className="px-2 py-0.5 text-xs rounded border outline-none dark:bg-slate-800 dark:text-white"
              />
            ) : (
              <span 
                onClick={() => setIsEditingDate(true)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer hover:bg-indigo-100 transition-all ${
                task.isComplete 
                  ? "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400" 
                  : "bg-indigo-50 text-indigo-600 border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300"
              }`}>
                ⏱️ Due: {formattedDate || "Add Date"} ✎
              </span>
            )}

            {isEditingStatus ? (
              <div className="flex gap-1" onMouseLeave={() => setIsEditingStatus(false)}>
                <button onClick={() => changeStatus('To Do')} className="px-2 py-1 text-[10px] font-bold rounded bg-slate-100 text-slate-700 hover:bg-slate-200">To Do</button>
                <button onClick={() => changeStatus('In Progress')} className="px-2 py-1 text-[10px] font-bold rounded bg-indigo-100 text-indigo-700 hover:bg-indigo-200">In Progress</button>
                <button onClick={() => changeStatus('Done')} className="px-2 py-1 text-[10px] font-bold rounded bg-emerald-100 text-emerald-700 hover:bg-emerald-200">Done</button>
              </div>
            ) : (
              <span 
                onClick={() => setIsEditingStatus(true)}
                className={`px-2.5 py-1 text-xs font-bold rounded-md border cursor-pointer transition-all ${
                  task.status === "In Progress" ? "bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-400" :
                  task.isComplete ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400" :
                  "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {task.status === "In Progress" ? "⏳ In Progress" : task.isComplete ? "✅ Done" : "📝 To Do"} ✎
              </span>
            )}

            {task.attachment ? (
              <a 
                href={task.attachment} 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-2.5 py-1 text-xs font-bold rounded-md bg-purple-50 text-purple-600 border border-purple-200 hover:bg-purple-100 transition-all dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-500/30"
              >
                📎 View PDF
              </a>
            ) : (
              <label className="px-2.5 py-1 text-xs font-bold rounded-md bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100 transition-all cursor-pointer dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700">
                📎 Attach
                <input 
                  type="file" 
                  accept="application/pdf" 
                  className="hidden" 
                  onChange={handleFileUpload}
                />
              </label>
            )}
          </div>
        </div>
      </div>

      <button onClick={deleteRow} className={`opacity-0 group-hover:opacity-100 p-2 ml-2 rounded-lg text-red-500 hover:bg-red-500 hover:text-white transition-all`}>
        Delete
      </button>
    </li>
  );
}

// ==========================================
// CHILD COMPONENT: Drag & Drop Kanban Board
// ==========================================
function KanbanBoard({ tasks, setTodolist, todolist, theme }) {
  const columns = ["To Do", "In Progress", "Done"];

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStatus = destination.droppableId;
    const isNowComplete = newStatus === "Done";

    const updatedTasks = todolist.map((t) =>
      t._id === draggableId ? { ...t, status: newStatus, isComplete: isNowComplete } : t
    );
    setTodolist(updatedTasks);

    try {
      await fetch(`http://localhost:5000/api/tasks/updatetask/${draggableId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "auth-token": localStorage.getItem("token") },
        body: JSON.stringify({ status: newStatus, isComplete: isNowComplete }),
      });
    } catch (error) {
      console.error("Failed to update status on drag", error);
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {columns.map((colName) => {
          const columnTasks = tasks.filter((t) => {
            if (t.isComplete) return colName === "Done";
            let taskStatus = t.status || "To Do";
            if (taskStatus === "Done" && !t.isComplete) taskStatus = "To Do"; 
            return taskStatus === colName;
          });

          return (
            <div key={colName} className={`p-4 rounded-2xl flex flex-col min-h-[400px] border-2 ${theme === "dark" ? "bg-slate-900/50 border-slate-700/50" : "bg-slate-50 border-slate-100"}`}>
              <h2 className={`font-bold text-lg mb-4 text-center ${theme === "dark" ? "text-slate-300" : "text-slate-600"}`}>
                {colName === "To Do" ? "📝 To Do" : colName === "In Progress" ? "⏳ In Progress" : "✅ Done"}
                <span className="ml-2 px-2 py-0.5 text-xs bg-slate-200 dark:bg-slate-700 rounded-full">{columnTasks.length}</span>
              </h2>

              <Droppable droppableId={colName}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-grow rounded-xl p-2 transition-all ${snapshot.isDraggingOver ? (theme === "dark" ? "bg-slate-800" : "bg-indigo-50") : ""}`}
                  >
                    {columnTasks.map((task, index) => (
                      <Draggable key={task._id} draggableId={task._id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`p-4 mb-3 rounded-xl shadow-sm border transition-all ${snapshot.isDragging ? "shadow-xl rotate-2 scale-105 z-50" : ""} ${theme === "dark" ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"}`}
                          >
                            <h3 className={`font-bold text-md ${task.isComplete ? "line-through opacity-50" : ""}`}>
                              {task.title}
                            </h3>
                            <p className="text-xs text-slate-500 truncate mt-1">{task.description}</p>
                            
                            <div className="mt-3 flex gap-2">
                              <span className="px-2 py-1 text-[10px] font-bold rounded bg-blue-100 text-blue-700">{task.tag || "General"}</span>
                              <span className={`px-2 py-1 text-[10px] font-bold rounded ${task.priority === "High" ? "bg-rose-100 text-rose-700" : task.priority === "Low" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                                {task.priority || "Medium"}
                              </span>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}

export default Home;