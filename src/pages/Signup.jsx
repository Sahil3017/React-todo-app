import { useState } from 'react';
import toast from 'react-hot-toast';

export default function Signup() {
  // 1. Dabba (State) jisme user ka type kiya hua data save hoga
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  // 2. Input box mein kuch bhi type karne par state update karne ka logic
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 3. Form Submit hone par Backend ko Call lagane ka logic
  const handleSignup = async (e) => {
    e.preventDefault(); // Page refresh hone se rokna
    
    try {
      // Node.js wale server par POST request bhejna
      const response = await fetch('http://localhost:5000/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', // Hum bata rahe hain ki data JSON format mein hai
        },
        body: JSON.stringify(formData) // Apne JS object ko JSON string mein badal kar bhejna
      });

      const data = await response.json(); // Backend se jo message aayega (Success ya Error)

      if (response.ok) {
        // alert("🎉 " + data.message); // Pehle success message dikhayega
        toast.success("🎉 " + data.message); // Naya success toast message
        
        // YEH HAI NAYA JADU:
        // Signup hote hi 1 second baad user ko Login page par bhej dega
        window.location.href = "/login"; 
      
      } else {
        // alert("❌ Error: " + data.error); // Agar email already exist karta hai (400 status)
        toast.error("❌ " + data.error); // Naya error toast message
      }
    } catch (error) {
      console.error("Integration Error:", error);
      // alert("Unable to connect to the server. Please try again later.");
      toast.error("Unable to connect to the server. Please try again later."); // Naya error toast message
    }
  };

  return (
    // 👇 Sirf ek main wrapper div hoga (Nayi flex-grow wali line)
    <div className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300 w-full">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-slate-100">
        
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600">
            Join ToDoApp to manage your workflow
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSignup}>
          <div className="space-y-4">
            <div>
              <input
                name="name"
                type="text"
                required
                className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
            <div>
              <input
                name="email"
                type="email"
                required
                className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
                placeholder="Email address"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div>
              <input
                name="password"
                type="password"
                required
                className="appearance-none rounded-xl relative block w-full px-4 py-3 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all hover:-translate-y-1 shadow-lg shadow-indigo-500/30"
            >
              Sign up
            </button>
            
            <div className="text-center mt-6">
              <p className="text-sm text-slate-600">
                Already have an account?{' '}
                <a href="/login" className="font-bold text-indigo-600 hover:text-indigo-500 underline decoration-2 underline-offset-4">
                  Log in here
                </a>
              </p>
            </div>
          </div>
        </form>

      </div>
    </div> // 👈 Dono Divs yahan sahi se close ho gaye
  );
}