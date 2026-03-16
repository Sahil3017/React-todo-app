import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar"; // 🌟 NAYA SIDEBAR IMPORT KIYA

// Import all pages
import Home from "./pages/Home"; // This is actually your "Tasks" page
import Dashboard from "./pages/Dashboard"; 
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Profile from "./pages/Profile";
import LinkedInCallback from './pages/LinkedInCallback';
import Projects from "./pages/Projects";
import Activities from "./pages/Activities";

function App() {
  // 🌟 MAGIC LOGIC: Find out which page the user is currently on
  const location = useLocation();
  
  // We don't want to show the Sidebar on these Auth pages
  const hideSidebarPages = ['/login', '/signup', '/forgot-password', '/reset-password', '/linkedin'];
  const shouldHideSidebar = hideSidebarPages.includes(location.pathname);

  return (
    // 🌟 SaaS Layout: Sidebar Left me (full height), baaki content Right me
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 overflow-hidden">
      
      {/* 🌟 1. VIP SIDEBAR (Left Side) */}
      {!shouldHideSidebar && <Sidebar />}

      {/* 🌟 2. MAIN CONTAINER (Right Side: Navbar + Pages) */}
      <div className="flex flex-col flex-grow w-full overflow-hidden">
        
        {/* NAVBAR stays on top of the content area */}
        {/* Note: Ab Theme aur Logout Sidebar me chale gaye hain, toh Navbar file se unhe hata dena! */}
        <Navbar />

        {/* ROUTES / PAGES CONTAINER */}
        <div className="flex-grow w-full overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tasks" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/profile" element={<Profile />} />
            <Route exact path="/linkedin" element={<LinkedInCallback />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/activities" element={<Activities />} />
            {/* 👆 YAHAN TAK 👆 */}
          </Routes>
        </div>
        
      </div>
    </div>
  );
}

export default App;