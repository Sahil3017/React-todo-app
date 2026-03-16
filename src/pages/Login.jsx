import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { GoogleLogin } from '@react-oauth/google';
// import { Link } from 'react-router-dom';
export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        //alert("✅ Login successful!");
        toast.success("✅ Login successful! Redirecting...");
        // Token ko browser ki memory mein save karna
        localStorage.setItem("token", data.token);
        // Dashboard par bhej do
        navigate("/");
      } else {
        // alert("❌ Error: " + data.error);
        toast.error("❌ " + data.error);
      }
    } catch (error) {
      console.error("Login Error:", error);
      toast.error("Unable to connect to the server. Please try again later.");
    }
  };

  // 🌟 New: LinkedIn Login Function
  const handleLinkedInLogin = () => {
    const clientId = "86lq0b9pk4dzpc"; 
    const redirectUri = encodeURIComponent("http://localhost:5173/linkedin");
    // scope mein 'openid profile email' mang rahe hain taaki naam aur email mil sake
    const scope = encodeURIComponent("openid profile email");
    const state = "random_string_xyz"; // Security ke liye ek random string
    
    // User ko LinkedIn ke login page par bhej do
    const linkedInUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&scope=${scope}`;
    
    window.location.href = linkedInUrl;
  };

  return (
    <div className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-xl border border-slate-100">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome Back!
          </h2>
          <p className="mt-2 text-sm text-slate-500 font-medium">
            Please enter your details to login
          </p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleLogin}>
          <div className="space-y-4">
            <input
              name="email"
              type="email"
              required
              placeholder="Email address"
              className="appearance-none rounded-xl block w-full px-4 py-3.5 border border-slate-200 placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
              value={formData.email}
              onChange={handleChange}
            />
            <input
              name="password"
              type="password"
              required
              placeholder="Password"
              className="appearance-none rounded-xl block w-full px-4 py-3.5 border border-slate-200 placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5"
          >
            Log in
          </button>
          
        </form>

        <div className="text-center mt-4">
   <Link to="/forgot-password" className="text-indigo-600 hover:underline text-sm font-medium">
      Forgot your password?
   </Link>
</div>
<div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-300 dark:border-slate-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-center hover:scale-105 transition-transform duration-300">
              <GoogleLogin
                onSuccess={async (credentialResponse) => {
                  try {
                    // Google se mila hua token hum apne Node.js backend ko bhej rahe hain
                    const res = await fetch("http://localhost:5000/api/auth/googlelogin", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({ token: credentialResponse.credential }),
                    });
                    
                    const data = await res.json();
                    
                    if (res.ok) {
                      // Backend ne apna auth-token de diya!
                      localStorage.setItem("token", data.authtoken);
                      toast.success("Google Login Successful! 🎉");
                      window.location.href = "/"; // Seedha Dashboard par bhej do
                    } else {
                      toast.error("Login failed: " + data.error);
                    }
                  } catch (error) {
                    console.error("Google Login Error:", error);
                    toast.error("Server connection error!");
                  }
                }}
                onError={() => {
                  console.log('Login Failed');
                  toast.error("Google Login failed ❌");
                }}
                shape="pill"
                size="large"
                text="continue_with"
              />
            </div>
            {/* Google Login Button (Tera purana code yahan hoga) */}
            
            {/* 🌟 NAYA: LinkedIn Login Button 👇 */}
            <div className="mt-4 flex justify-center hover:scale-105 transition-transform duration-300">
              <button
                type="button"
                onClick={handleLinkedInLogin}
                className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-[#0A66C2] text-white font-bold rounded-full shadow-md hover:bg-[#004182] transition-colors"
              >
                {/* LinkedIn  Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                Continue with LinkedIn
              </button>
            </div>
          </div>

        <div className="text-center">
          <p className="text-sm text-slate-600">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-semibold text-indigo-600 hover:text-indigo-500 underline decoration-2 underline-offset-4"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
