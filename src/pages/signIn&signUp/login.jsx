import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { Leaf, Mail, Lock, Eye, EyeOff, LogIn, Shield, TreeDeciduous, Sparkles } from 'lucide-react';
import loginPageImage from '../../assets/loginImage.png';


const LoginPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", remember: true });
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState("");

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (!form.password) e.password = "Password is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setLoginError(""); // Clear previous login error
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/user/signin`, {
        Email: form.email,
        password: form.password,
      });

      if (response.data.message === "Login Successfull!") {
        toast.success("Login Success");
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        // Dispatch custom event to notify other components
        window.dispatchEvent(new CustomEvent('authChange', { 
          detail: { isLoggedIn: true } 
        }));

        const user = response.data.user;
        if (user.role === "admin") navigate("/admin");
        else navigate("/");
      } else {
        setLoginError(response.data.message || "Login Failed");
        toast.error(response.data.message || "Login Failed");
      }
    } catch (err) {
      console.error("Login error", err);
      // Extract backend error message if available
      const errorMessage = err.response?.data?.message || "Invalid login credentials. Please check your email and password.";
      setLoginError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 flex items-center justify-center p-4">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      </div>

      <div className="relative w-full max-w-6xl bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-emerald-100/50">
        <div className="flex flex-col lg:flex-row">
          {/* Left Side - Form Section */}
          <div className="flex-1 p-8 lg:p-12">
            {/* Logo and Brand */}
            <div className="mb-8 flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-emerald-400 rounded-full blur-md opacity-60"></div>
                <Leaf className="relative w-10 h-10 text-emerald-600" strokeWidth={1.5} />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-700 to-green-600 bg-clip-text text-transparent">
                  EverGreen
                </h1>
                <p className="text-xs text-emerald-600">Gamify Tree Planting</p>
              </div>
            </div>

            {/* Welcome Message */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-emerald-500" />
                <h2 className="text-3xl font-bold text-gray-800">
                  Don't just imagine paradise,
                </h2>
              </div>
              <p className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
                Experience it!
              </p>
              <p className="text-gray-600 mt-3 text-lg">
                We'll help you plan your dream escape.
              </p>
            </div>

            {/* Login Error Message */}
            {loginError && (
              <div className="mb-4 text-red-600 bg-red-50 border border-red-200 rounded px-4 py-2 text-sm">
                {loginError}
              </div>
            )}
            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-emerald-500" />
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={onChange}
                    placeholder="Enter your email"
                    className="w-full px-4 py-3 pl-11 border border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 transition-all duration-200 outline-none bg-white/50"
                    required
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                  )}  
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-500" />
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={onChange}
                    placeholder="Enter your password"
                    className="w-full px-4 py-3 pl-11 pr-11 border border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-200 transition-all duration-200 outline-none bg-white/50"
                    required
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                  )}    
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={form.remember}
                    onChange={onChange}
                    className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                  />
                  <span className="text-sm text-gray-600">Remember me</span>
                </label>
                <button
                  type="button"
                  className="text-sm text-emerald-600 hover:text-emerald-700 font-medium transition-colors"
                >
                  Forgotten Password?
                </button>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-emerald-600 to-green-600 text-white py-3 rounded-xl font-semibold hover:from-emerald-700 hover:to-green-700 transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-emerald-500/25 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Logging in...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    Login
                  </>
                )}
              </button>

              {/* Sign Up Link */}
              <p className="text-center text-gray-600">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors"
                >
                  Sign up!
                </button>
              </p>

              {/* Verify Email Link */}
              <p className="text-center text-sm text-gray-500 mt-2">
                Need to verify your email?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/verify-email')}
                  className="text-emerald-600 font-medium hover:text-emerald-700 transition-colors underline"
                >
                  Verify here
                </button>
              </p>
            </form>

            {/* Eco-friendly Message */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                <TreeDeciduous className="w-3 h-3" />
                <span>Plant trees, earn XP, make Earth greener</span>
                <Shield className="w-3 h-3" />
              </div>
            </div>
          </div>

          {/* Right Side - Full Image Section */}
            <div className="relative lg:w-1/2 overflow-hidden">
                <img
                    src={loginPageImage}
                    alt="Green paradise"
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&h=1000&fit=crop';
                    }}
                />
                {/* Optional overlay for text readability if needed */}
                <div className="absolute inset-0 bg-black/20"></div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;