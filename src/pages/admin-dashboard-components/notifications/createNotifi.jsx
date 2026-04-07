import React, { useState } from 'react';
import axios from 'axios';
import { Save, ArrowLeft, Send, Sparkles, Megaphone, CheckCircle2, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { toast } from 'react-toastify';

export default function CreateNotification({ isDarkMode, onBack, onSuccess }) {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [type, setType] = useState('info');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!title || !body) {
            toast.error("Title and body are required");
            return;
        }

        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/notification`,
                { title, body, type },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            toast.success("Notification created successfully!");
            onSuccess(response.data.notification);
        } catch (error) {
            console.error("Error creating notification:", error);
            toast.error(error.response?.data?.message || "Failed to create notification");
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClasses = `w-full px-5 py-3.5 rounded-xl border-2 outline-none transition-all font-bold text-sm ${isDarkMode ? 'bg-gray-900/50 border-gray-700 focus:border-green-500 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 focus:border-green-500 text-gray-800 placeholder-gray-400 focus:bg-white'} shadow-sm`;
    const labelClasses = `block text-sm font-extrabold mb-2 uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`;

    // Get preview styling
    let PreviewIcon = Info;
    let previewBg = isDarkMode ? 'bg-blue-900/30 border-blue-800' : 'bg-blue-50 border-blue-200';
    let previewIconColor = 'text-blue-500';

    if (type === 'success') {
        PreviewIcon = CheckCircle2;
        previewBg = isDarkMode ? 'bg-green-900/30 border-green-800' : 'bg-green-50 border-green-200';
        previewIconColor = 'text-green-500';
    } else if (type === 'warning') {
        PreviewIcon = AlertTriangle;
        previewBg = isDarkMode ? 'bg-orange-900/30 border-orange-800' : 'bg-orange-50 border-orange-200';
        previewIconColor = 'text-orange-500';
    } else if (type === 'alert') {
        PreviewIcon = AlertCircle;
        previewBg = isDarkMode ? 'bg-red-900/30 border-red-800' : 'bg-red-50 border-red-200';
        previewIconColor = 'text-red-500';
    }

    return (
        <div className={`w-full max-w-6xl mx-auto ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
            
            <div className="flex items-center gap-4 mb-8">
                <button 
                    onClick={onBack}
                    className={`p-2.5 rounded-xl transition-all hover:-translate-x-1 ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-200 shadow-sm'}`}
                >
                    <ArrowLeft size={22} />
                </button>
                <div>
                    <h2 className="text-3xl font-black tracking-tight flex items-center gap-2">
                        Create Broadcast <Sparkles size={24} className="text-yellow-500" />
                    </h2>
                    <p className={`text-sm mt-1 font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Compose a new message to instantly notify your platform users.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Form Column */}
                <div className="lg:col-span-7 space-y-6">
                    <div className={`rounded-3xl shadow-sm border p-8 relative overflow-hidden ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-bl-full pointer-events-none"></div>
                        
                        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                            <div>
                                <label className={labelClasses}>Headline / Title</label>
                                <input 
                                    type="text" 
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g., Global Planting Mission Complete!"
                                    className={inputClasses}
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClasses}>Notification Type</label>
                                <div className="relative">
                                    <select 
                                        value={type}
                                        onChange={(e) => setType(e.target.value)}
                                        className={`${inputClasses} appearance-none cursor-pointer`}
                                    >
                                        <option value="info">System Info</option>
                                        <option value="alert">Critical Alert</option>
                                        <option value="success">Success / Reward</option>
                                        <option value="warning">Warning</option>
                                    </select>
                                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                                        <svg className={`w-5 h-5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className={labelClasses}>Full Message Body</label>
                                <textarea 
                                    value={body}
                                    onChange={(e) => setBody(e.target.value)}
                                    placeholder="Write the detailed broadcast message here..."
                                    rows="6"
                                    className={`${inputClasses} resize-none leading-relaxed`}
                                    required
                                ></textarea>
                            </div>

                            <div className="pt-4 flex gap-4">
                                <button 
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex-1 px-6 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 shadow-xl shadow-green-500/20 transition-all hover:-translate-y-1 flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:translate-y-0"
                                >
                                    {isSubmitting ? (
                                        <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    ) : (
                                        <><Send size={20} /> Publish Broadcast</>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Live Preview Column */}
                <div className="lg:col-span-5">
                    <div className="sticky top-8">
                        <h4 className={`text-sm font-extrabold uppercase tracking-widest mb-4 flex items-center gap-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                            <Megaphone size={16} /> Live Preview
                        </h4>
                        
                        <div className={`p-8 rounded-3xl border-2 border-dashed ${isDarkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                            
                            {/* Device Mockup Wrapper */}
                            <div className={`rounded-2xl shadow-2xl overflow-hidden border ${isDarkMode ? 'bg-gray-800 border-gray-700 shadow-black/50' : 'bg-white border-gray-100 shadow-xl'}`}>
                                <div className={`px-4 py-3 border-b flex items-center justify-between ${isDarkMode ? 'border-gray-700 bg-gray-900' : 'border-gray-100 bg-gray-50'}`}>
                                    <span className={`text-xs font-bold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>User's Device</span>
                                </div>
                                
                                <div className="p-4 sm:p-6 bg-gradient-to-br from-transparent to-black/5">
                                    {/* The Actual Notification Card Preview */}
                                    <div className={`p-4 rounded-2xl border backdrop-blur-sm shadow-lg transform transition-all duration-300 ${previewBg}`}>
                                        <div className="flex gap-4 items-start">
                                            <div className={`p-2.5 rounded-xl bg-white/80 dark:bg-gray-800/80 shadow-sm shrink-0 ${previewIconColor}`}>
                                                <PreviewIcon size={24} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h5 className={`font-bold text-base mb-1 truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                                    {title || "Notification Title"}
                                                </h5>
                                                <p className={`text-sm leading-relaxed break-words line-clamp-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                                                    {body || "Your notification body will appear here. It expands gracefully to fit multiple lines."}
                                                </p>
                                                <span className={`text-[10px] uppercase font-bold tracking-wider mt-3 block opacity-60 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                    Just now • System
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <p className={`text-center text-xs mt-6 font-medium ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                This is how the notification will appear to users in their inbox or toast popups.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}
