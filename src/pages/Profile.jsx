import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

function Profile() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState({ name: "Loading...", email: "..." });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [loading, setLoading] = useState(false);

  // 🌟 Edit Name ke liye States
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState("");
  const [nameLoading, setNameLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/getuser", {
        method: "GET",
        headers: { "auth-token": localStorage.getItem("token") },
      });
      const data = await res.json();
      if (res.ok) {
        setUserData({ name: data.name, email: data.email });
        setTempName(data.name); // put the name in temp state for editing
      }
    } catch (error) {
      console.error("Error fetching profile");
    }
  };

  // 🌟 New: Name Update function
  const handleUpdateName = async () => {
    if (!tempName.trim() || tempName === userData.name) {
      setIsEditing(false);
      return;
    }
    setNameLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/updatename", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("token"),
        },
        body: JSON.stringify({ name: tempName }),
      });
      const data = await res.json();
      if (res.ok) {
        setUserData({ ...userData, name: data.user.name });
        toast.success("Name updated successfully! ✨");
        setIsEditing(false);
      } else {
        toast.error(data.error || "Update failed");
      }
    } catch (error) {
      toast.error("Server error!");
    }
    setNameLoading(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error("Naya password dono jagah same hona chahiye!");
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/changepassword", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("token"),
        },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Password Updated Successfully! 🚀");
        setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
        setShowPasswordForm(false);
      } else {
        toast.error(data.error || "Failed to update password");
      }
    } catch (error) {
      toast.error("Server connection error!");
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully! 👋");
    navigate("/login");
  };

  return (
    <div className="flex-grow flex items-center justify-center p-6 w-full transition-colors duration-300">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 p-8 transition-all duration-500 hover:shadow-2xl">
        
        {/* User ki Basic Info */}
        <div className="flex flex-col items-center text-center">
          <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-4xl font-extrabold text-white shadow-lg mb-4 shadow-indigo-500/30">
            {userData.name.charAt(0).toUpperCase()}
          </div>

          {/* 🌟 UPDATED: Name Display with Edit Logic */}
          {!isEditing ? (
            <div className="flex items-center gap-2 group mb-1">
              <h2 className="text-3xl font-bold text-slate-800 dark:text-white">
                {userData.name}
              </h2>
              <button 
                onClick={() => { setIsEditing(true); setTempName(userData.name); }} 
                className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-indigo-500 bg-slate-100 dark:bg-slate-700 p-1 rounded-full text-sm"
              >
                ✏️
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-2">
              <input 
                type="text" 
                value={tempName} 
                onChange={(e) => setTempName(e.target.value)}
                className="px-3 py-1 text-xl font-bold rounded-lg border border-indigo-500 bg-indigo-50 dark:bg-slate-900 text-slate-900 dark:text-white outline-none w-full max-w-[200px] text-center"
                autoFocus
              />
              <button onClick={handleUpdateName} disabled={nameLoading} className="text-green-500 text-xl font-bold">
                {nameLoading ? "..." : "✅"}
              </button>
              <button onClick={() => setIsEditing(false)} className="text-red-500 text-xl font-bold">❌</button>
            </div>
          )}

          <p className="text-slate-500 dark:text-slate-400 font-medium bg-slate-100 dark:bg-slate-700/50 px-4 py-1.5 rounded-full text-sm">
            {userData.email}
          </p>
        </div>

        <hr className="my-8 border-slate-100 dark:border-slate-700" />

        {/* Buttons Section */}
        {!showPasswordForm ? (
          <div className="space-y-4">
            <button 
              onClick={() => setShowPasswordForm(true)}
              className="w-full py-3.5 bg-slate-100 dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all border border-transparent hover:border-indigo-200 dark:hover:border-slate-500"
            >
              Change Password 🔒
            </button>
            
            <button 
              onClick={() => navigate("/")} 
              className="w-full py-3.5 bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300 font-bold rounded-xl border border-slate-200 dark:border-slate-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 hover:border-indigo-300 dark:hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300"
            >
              ← Back to Tasks
            </button>

            <button 
              onClick={handleLogout}
              className="w-full py-3.5 mt-4 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 font-bold rounded-xl border border-red-100 dark:border-red-500/20 hover:bg-red-500 hover:text-white dark:hover:bg-red-600 dark:hover:text-white hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 flex items-center justify-center gap-2"
            >
              Logout 🚪
            </button>
          </div>
        ) : (
          /* Password Change Form (Wahi purana logic) */
          <form onSubmit={handlePasswordChange} className="space-y-5 animate-fade-in">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 text-center">Update Your Password</h3>
            
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">Current Password</label>
              <input
                type="password"
                required
                placeholder="Enter current password"
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">New Password</label>
              <input
                type="password"
                required
                placeholder="Enter new password"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">Confirm New Password</label>
              <input
                type="password"
                required
                placeholder="Type new password again"
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowPasswordForm(false);
                  setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
                }}
                className="flex-1 py-3 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg hover:-translate-y-0.5 transition-all"
              >
                {loading ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}

export default Profile;