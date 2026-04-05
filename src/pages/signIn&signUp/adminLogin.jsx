import React, { useState, useEffect } from 'react';
import { Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, TreePine, LockKeyhole } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export default function AdminLogin() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setLoading] = useState(false);
    const [form, setForm] = useState({ email: "", password: "", remember: true });
    const [loginError, setLoginError] = useState("");

    // If already logged in as admin, redirect to dashboard automatically
    useEffect(() => {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        if (token && userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user.role === 'admin') {
                    navigate('/admin');
                }
            } catch(e) {}
        }
    }, [navigate]);

    const onChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    };

    const handleSubmit = async (ev) => {
        ev.preventDefault();
        setLoginError("");

        if (!form.email || !form.password) {
            setLoginError("Email and Password are required.");
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/user/signin`, {
                Email: form.email,
                password: form.password,
            });

            if (response.data.message === "Login Successfull!") {
                const user = response.data.user;
                
                // Enforce Admin Role
                if (user.role !== "admin") {
                    setLoginError("Access Denied: You do not have administrator privileges.");
                    toast.error("Access Denied.");
                    setLoading(false);
                    return;
                }

                toast.success("Admin Login Successful");
                localStorage.setItem("token", response.data.token);
                localStorage.setItem("user", JSON.stringify(user));

                // Dispatch global auth event (like your regular login)
                window.dispatchEvent(new CustomEvent('authChange', { 
                    detail: { isLoggedIn: true } 
                }));

                navigate("/admin");
            } else {
                setLoginError(response.data.message || "Login Failed");
                toast.error(response.data.message || "Login Failed");
            }
        } catch (err) {
            console.error("Login error", err);
            const errorMessage = err.response?.data?.message || "Invalid credentials.";
            setLoginError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F4F7F4] flex items-center justify-center p-4 sm:p-8 font-sans relative overflow-hidden">
            
            {/* Background Decorators */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-green-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse transition-all duration-1000"></div>
            <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>

            {/* Main Login Card */}
            <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden relative z-10 animate-fade-in-up">
                
                {/* LEFT SIDE: Image & Branding panel */}
                <div className="md:w-5/12 bg-[#1C361D] relative hidden md:block overflow-hidden group">
                    <img 
                        src="https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=800&q=80" 
                        alt="Forest Background" 
                        className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-1000 ease-in-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A1A0C] via-[#1C361D]/80 to-transparent"></div>
                    
                    <div className="absolute inset-0 p-12 flex flex-col justify-end">
                        <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6 shadow-xl border border-white/20">
                            <ShieldCheck size={32} className="text-green-400" />
                        </div>
                        <h2 className="text-4xl font-extrabold text-white leading-tight mb-4 tracking-wide">
                            Admin <br /> Secure Portal
                        </h2>
                        <p className="text-green-200/80 text-sm leading-relaxed mb-6">
                            Authorized personnel only. Access strictly monitored and secured for the protection of EverGreen systems and user data.
                        </p>
                        <div className="flex items-center gap-3 bg-black/30 backdrop-blur-sm p-4 rounded-xl border border-white/10 w-fit">
                           <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.8)]"></div>
                           <span className="text-xs font-bold tracking-widest text-white uppercase opacity-90">Systems Online</span>
                        </div>
                    </div>
                </div>

                {/* RIGHT SIDE: Interactive Login Form */}
                <div className="w-full md:w-7/12 p-8 sm:p-12 lg:p-16 flex flex-col justify-center bg-white">
                    
                    {/* Mobile Logo Header */}
                    <div className="flex md:hidden items-center gap-2 mb-10">
                        <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                            <TreePine size={20} />
                        </div>
                        <div>
                            <span className="font-extrabold text-xl block leading-tight text-gray-800">EverGreen</span>
                            <span className="text-xs font-bold tracking-wider uppercase text-green-600">Admin Portal</span>
                        </div>
                    </div>

                    <div className="mb-2 hidden md:block">
                        <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center mb-4">
                             <LockKeyhole size={24} />
                        </div>
                    </div>

                    <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Welcome Back.</h1>
                    <p className="text-sm font-medium text-gray-500 mb-10">Please enter your administrative credentials to securely log in.</p>

                    {/* Error Banner */}
                    {loginError && (
                        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-bold flex items-center gap-2">
                            <span className="flex-1">{loginError}</span>
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        
                        {/* Email / Admin ID Input */}
                        <div className="group">
                            <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-widest mb-2">Admin Email / ID</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-green-600 transition-colors">
                                    <Mail size={20} />
                                </div>
                                <input 
                                    type="text"
                                    name="email"
                                    value={form.email}
                                    onChange={onChange}
                                    placeholder="admin@evergreen.org"
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium text-gray-800 focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 outline-none transition-all duration-300"
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div className="group">
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-widest">Master Password</label>
                                <a href="#" className="text-xs font-bold text-green-600 hover:text-green-800 transition-colors">Contact IT Support?</a>
                            </div>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-green-600 transition-colors">
                                    <Lock size={20} />
                                </div>
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    name="password"
                                    value={form.password}
                                    onChange={onChange}
                                    placeholder="••••••••••••••••"
                                    className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium text-gray-800 focus:bg-white focus:border-green-500 focus:ring-4 focus:ring-green-500/10 outline-none transition-all duration-300 tracking-wider"
                                />
                                <button 
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        {/* Remember & 2FA Info */}
                        <div className="flex items-center justify-between pt-2">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className="relative flex items-center justify-center">
                                    <input type="checkbox" className="peer sr-only" />
                                    <div className="w-5 h-5 bg-gray-100 border-2 border-gray-300 rounded-md peer-checked:bg-green-600 peer-checked:border-green-600 transition-colors"></div>
                                    <div className="absolute text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                </div>
                                <span className="text-sm font-semibold text-gray-600 group-hover:text-gray-800 transition-colors">Remember this device</span>
                            </label>
                        </div>

                        {/* Login Button */}
                        <div className="pt-4">
                            <button 
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-3 bg-gray-900 text-white py-4 rounded-2xl font-bold text-[15px] hover:bg-black hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group disabled:opacity-75 disabled:cursor-wait"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-green-600/0 via-green-600/40 to-green-600/0 w-[200%] translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]"></div>
                                {isLoading ? "Authenticating..." : "Secure Authentication"}
                                {!isLoading && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
                            </button>
                        </div>
                    </form>

                    {/* Footer Nav */}
                    <div className="mt-10 pt-6 border-t border-gray-100 text-center">
                        <p className="text-xs font-semibold text-gray-500">
                            Navigating by mistake? <a href="/" className="text-green-600 hover:text-green-800 hover:underline transition-all">Return to Public Homepage</a>
                        </p>
                    </div>

                </div>
            </div>

            {/* Custom Keyframes embedded nicely for tailwind JIT */}
            <style jsx>{`
                @keyframes shimmer {
                    100% { transform: translateX(100%); }
                }
                .animate-fade-in-up {
                    animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
                @keyframes fadeInUp {
                    0% { opacity: 0; transform: translateY(30px) scale(0.98); }
                    100% { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
}