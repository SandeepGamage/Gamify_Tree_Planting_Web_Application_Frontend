import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Mail, KeyRound, RefreshCw, ArrowLeft } from 'lucide-react';
import Navbar from '../../components/Navbar';

const VerifyEmailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setLoading] = useState(false);
  const [isResending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    // If the user came from signup, we have the email in state
    if (location.state?.email) {
      setEmail(location.state.email);
      setSuccessMsg("An OTP has been sent successfully to your email!");
    }
  }, [location.state]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email) {
      setErrorMsg("Email is required.");
      return;
    }
    if (!otp) {
      setErrorMsg("OTP is required.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/user/verify`, {
        Email: email,
        otp: otp
      });

      if (response.status === 200) {
        toast.success(response.data.message || "Email verified successfully! Redirecting to login...");
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err) {
      console.error("Verification error", err);
      const message = err.response?.data?.message || "Failed to verify email.";
      setErrorMsg(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast.error("Email is required to resend OTP.");
      return;
    }

    setResending(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/user/resendOtp`, {
        Email: email
      });

      if (response.status === 200) {
        const msg = response.data.message || "New OTP sent successfully!";
        setSuccessMsg(msg);
        toast.success(msg);
      }
    } catch (err) {
      console.error("Resend OTP error", err);
      const message = err.response?.data?.message || "Failed to resend OTP.";
      toast.error(message);
      setErrorMsg(message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div>
      <Navbar />
      <ToastContainer />
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 flex items-center justify-center p-4 pt-24">
        {/* Background decorative elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-80 h-80 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
          <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        </div>

        <div className="relative w-full max-w-md bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-emerald-100/50">

          {/* Back to Login */}
          <button
            onClick={() => navigate('/login')}
            className="absolute top-6 left-6 text-gray-400 hover:text-emerald-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4 relative">
              <div className="absolute inset-0 bg-emerald-400 rounded-full blur-md opacity-40"></div>
              <ShieldCheck className="w-8 h-8 text-emerald-600 relative z-10" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 text-center">Verify Your Email</h2>
            <p className="text-gray-500 text-sm text-center mt-2 px-4">
              We've sent a verification code to your email. Please enter it below to activate your account.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-6 text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm flex items-start gap-2">
              <div className="mt-0.5 font-bold">!</div>
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-6 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm flex items-start gap-2">
              <div className="mt-0.5 font-bold">✓</div>
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-5">
            {/* Email Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-500" />
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  readOnly={!!location.state?.email}
                  placeholder="Enter your email"
                  className={`w-full px-4 py-3 pl-11 border border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 transition-all duration-200 outline-none ${location.state?.email ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'bg-white/50'}`}
                  required
                />
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>

            {/* OTP Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-emerald-500" />
                Verification Code
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP"
                  className="w-full px-4 py-3 pl-11 border border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 transition-all duration-200 outline-none bg-white/50 tracking-widest font-mono text-lg"
                  required
                />
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !email || !otp}
              className="w-full bg-gradient-to-r from-emerald-600 to-green-600 text-white py-3 rounded-xl font-semibold hover:from-emerald-700 hover:to-green-700 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Verifying...
                </>
              ) : (
                "Verify Email"
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-600 mb-2">Didn't receive the code?</p>
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending || !email}
              className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors flex items-center justify-center gap-2 w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isResending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Sending new code...
                </>
              ) : (
                "Resend OTP"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
