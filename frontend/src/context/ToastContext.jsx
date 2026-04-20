import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'success', duration = 3000) => {
        const id = Math.random().toString(36).substr(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);

        setTimeout(() => {
            setToasts((prev) => prev.filter((toast) => toast.id !== id));
        }, duration);
    }, []);

    const success = useCallback((message, duration) => showToast(message, 'success', duration), [showToast]);
    const error = useCallback((message, duration) => showToast(message, 'error', duration), [showToast]);
    const info = useCallback((message, duration) => showToast(message, 'info', duration), [showToast]);

    useEffect(() => {
        const handleApiToast = (event) => {
            const { type, message } = event.detail;
            if (type === 'error') {
                error(message);
            } else if (type === 'success') {
                success(message);
            } else {
                info(message);
            }
        };

        window.addEventListener('api-toast', handleApiToast);
        return () => window.removeEventListener('api-toast', handleApiToast);
    }, [error, success, info]);

    return (
        <ToastContext.Provider value={{ success, error, info }}>
            {children}
            {/* Toast Container */}
            <div className="fixed top-4 right-4 z-50 flex flex-col space-y-2 pointer-events-none max-w-sm w-full">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`pointer-events-auto transform transition-all duration-300 ease-out flex items-center p-4 rounded-xl shadow-lg border-l-4 animate-fade-in-up
                            ${toast.type === 'success' ? 'bg-white border-green-500 text-slate-800' : ''}
                            ${toast.type === 'error' ? 'bg-white border-red-500 text-slate-800' : ''}
                            ${toast.type === 'info' ? 'bg-white border-primary-500 text-slate-800' : ''}
                        `}
                    >
                        {/* Icon */}
                        <div className="flex-shrink-0 mr-3">
                            {toast.type === 'success' && (
                                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                    <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                </div>
                            )}
                            {toast.type === 'error' && (
                                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                    <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                </div>
                            )}
                            {toast.type === 'info' && (
                                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                                    <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                </div>
                            )}
                        </div>
                        {/* Message */}
                        <div className="flex-1 font-medium text-sm">
                            {toast.message}
                        </div>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};
