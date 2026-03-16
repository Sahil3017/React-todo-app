import { useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";

function LinkedInCallback() {
  const navigate = useNavigate();
  const location = useLocation();
  const hasCalled = useRef(false);

  useEffect(() => {
    if (hasCalled.current) return;
    hasCalled.current = true;

    const params = new URLSearchParams(location.search);
    const code = params.get("code");
    const error = params.get("error");

    if (error) {
      toast.error("Login cancel kar diya bhai!");
      navigate("/login");
      return;
    }

    if (code) {
      sendCodeToBackend(code);
    } else {
      navigate("/login");
    }
  }, [location, navigate]);

  const sendCodeToBackend = async (code) => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/linkedinlogin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }), 
      });
      
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.authtoken);
        toast.success("LinkedIn Login Successful! 🚀");
        navigate("/");
      } else {
        toast.error(data.error || "LinkedIn Login failed !");
        navigate("/login");
      }
    } catch (error) {
      toast.error("Backend connection error!");
      navigate("/login");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen w-full bg-slate-50 dark:bg-slate-900">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-[#0A66C2] border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white animate-pulse">
          Connecting to LinkedIn...
        </h2>
      </div>
    </div>
  );
}

export default LinkedInCallback;