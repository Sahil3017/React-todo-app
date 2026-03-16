import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";

function ResetPassword() {
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isVerified, setIsVerified] = useState(false); // OTP verify hone par true hoga
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";

  // Step 1: Inline OTP Verification
  const handleVerifyOtp = async () => {
    if (!otp) return toast.error("Bhai, pehle OTP toh daal!");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }), // Isme password nahi bhej rahe
      });
      const data = await res.json();
      if (res.ok) {
        setIsVerified(true);
        toast.success("OTP verified successfully! 🎉");
      } else {
        toast.error(data.error || "Invalid OTP. Please try again.");
      }
    } catch (err) {
      toast.error("Unable to connect to the server. Please try again later.");;
    }
    setLoading(false);
  };

  // Step 2: Final Password Update
  const handleFinalUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword }), // Sab bhej rahe hain
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Password updated successfully! You can now login.");
        navigate("/login");
      } else {
        toast.error(data.error || "Failed to update password. Please try again.");
      }
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-slate-100">
        <h2 className="text-3xl font-bold text-slate-800 mb-2 text-center">Reset Password</h2>
        <p className="text-slate-500 text-sm text-center mb-8 italic">{email}</p>
        
        <div className="space-y-6">
          {/* OTP Section */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600">Verification OTP</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="4-digit code"
                disabled={isVerified}
                className={`flex-1 p-3 border rounded-xl outline-none transition-all ${isVerified ? 'bg-green-50 border-green-500 text-green-700 font-bold' : 'focus:ring-2 focus:ring-indigo-500 border-slate-200'}`}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
              <button 
                onClick={handleVerifyOtp}
                disabled={isVerified || loading}
                className={`px-5 py-2 rounded-xl font-bold transition-all ${isVerified ? 'bg-green-500 text-white shadow-none' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'}`}
              >
                {isVerified ? "✓" : loading ? "..." : "Verify"}
              </button>
            </div>
          </div>

          <hr className="border-slate-50" />

          {/* New Password Section */}
          <form onSubmit={handleFinalUpdate} className={`space-y-5 transition-all duration-500 ${isVerified ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600">New Secure Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                disabled={!isVerified}
                className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={!isVerified}
              className={`w-full py-3.5 rounded-xl font-bold text-white transition-all ${isVerified ? 'bg-green-600 hover:bg-green-700 shadow-lg shadow-green-100' : 'bg-slate-300'}`}
            >
              Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;