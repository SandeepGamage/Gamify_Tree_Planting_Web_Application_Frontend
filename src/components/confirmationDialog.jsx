import React from 'react';
import ReactDOM from 'react-dom';
import { AlertTriangle, Info, CheckCircle, ShieldAlert } from 'lucide-react';

const ConfirmationDialog = ({ 
    isOpen, 
    onClose, 
    onConfirm, 
    title, 
    message, 
    confirmText = "Confirm", 
    cancelText = "Cancel", 
    type = "danger", // can be 'danger', 'warning', 'info', 'success'
    isDarkMode = false
}) => {
    if (!isOpen) return null;

    const getColors = () => {
        switch(type) {
            case 'danger': return { bg: 'bg-red-600 hover:bg-red-700 shadow-red-500/30', iconBg: isDarkMode ? 'bg-red-900/30 text-red-500 border border-red-900/50' : 'bg-red-50 text-red-500', icon: AlertTriangle };
            case 'warning': return { bg: 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/30', iconBg: isDarkMode ? 'bg-orange-900/30 text-orange-500 border border-orange-900/50' : 'bg-orange-50 text-orange-500', icon: ShieldAlert };
            case 'success': return { bg: 'bg-green-600 hover:bg-green-700 shadow-green-500/30', iconBg: isDarkMode ? 'bg-green-900/30 text-green-500 border border-green-900/50' : 'bg-green-50 text-green-500', icon: CheckCircle };
            default: return { bg: 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30', iconBg: isDarkMode ? 'bg-blue-900/30 text-blue-500 border border-blue-900/50' : 'bg-blue-50 text-blue-500', icon: Info };
        }
    };

    const styles = getColors();
    const Icon = styles.icon;

    const dialog = (
        <div
            style={{ position: 'fixed', inset: 0, zIndex: 99999 }}
            className="flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
            <style>{`
                @keyframes dialogFadeIn {
                    from { opacity: 0; transform: scale(0.93); }
                    to   { opacity: 1; transform: scale(1); }
                }
                .dialog-card {
                    animation: dialogFadeIn 0.22s cubic-bezier(0.16,1,0.3,1) forwards;
                }
            `}</style>
            <div className={`dialog-card w-full max-w-[420px] rounded-[24px] shadow-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
                <div className="p-8 pb-6 flex flex-col items-center text-center">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-inner ${styles.iconBg}`}>
                        <Icon size={36} strokeWidth={2.5} />
                    </div>
                    <h3 className={`text-2xl font-black mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {title}
                    </h3>
                    <p className={`font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {message}
                    </p>
                </div>
                <div className={`flex items-center gap-4 p-6 pt-2 border-t ${isDarkMode ? 'border-gray-700 bg-gray-900/20' : 'border-gray-100 bg-gray-50/50'}`}>
                    <button
                        onClick={onClose}
                        className={`flex-1 py-3.5 rounded-xl font-bold transition-all ${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600 shadow-sm' : 'bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 shadow-sm'}`}
                    >
                        {cancelText}
                    </button>
                    <button
                        onClick={async () => {
                            await onConfirm();
                            onClose();
                        }}
                        className={`flex-1 py-3.5 text-white rounded-xl font-bold border-none transition-all shadow-lg active:scale-95 ${styles.bg}`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );

    // Portal renders directly into document.body — escapes ALL parent stacking contexts
    return ReactDOM.createPortal(dialog, document.body);
};

export default ConfirmationDialog;
