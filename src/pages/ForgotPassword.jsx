import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

function ForgotPassword() {
    const navigate = useNavigate();
  // 1. State to hold the email input
  const [email, setEmail] = useState("");

  // 2. Handle input change while pressing the button
  const handleSendOtp = async (e) => {
    e.preventDefault();
    try {
      // Send POST request to the backend with the email
      const response = await fetch("http://localhost:5000/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }), 
      });

      const data = await response.json(); 

      if (response.ok) {
        toast.success(data.message || "OTP sent to your email! 🎉");
        // Redirect to OTP verification page 
        navigate("/reset-password", { state: { email: email } });
      } else {
        toast.error(data.error || "Failed to send OTP. Please try again.");
      }
    } catch (error) {
      // console.error("Integration Error:", error);
      toast.error("Unable to connect to the server. Please try again later.");
    }
  };

  // user interface for forgot password page
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
      <div className="p-8 bg-white rounded-xl shadow-lg w-96">
        <h2 className="text-2xl font-bold mb-4 text-center">Forgot Password 🔒</h2>
        <p className="text-slate-500 mb-6 text-center text-sm">
          Enter your registered email and we'll send you an OTP to reset your password.
        </p>

        <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="px-4 py-2 border rounded-lg outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700 transition"
          >
            Send OTP
          </button>
        </form>
      </div>
    </div>
  );
}


export default ForgotPassword;