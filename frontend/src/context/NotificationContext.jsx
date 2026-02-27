import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { toast } from 'react-toastify';

const NotificationContext = createContext();

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const addNotification = useCallback((message, type = 'info') => {
        const id = Date.now();
        const newNotification = {
            id,
            message,
            type,
            timestamp: new Date(),
            read: false
        };
        setNotifications(prev => {
            // Check if exact same notification was added in the last 1 second to avoid duplicates
            if (prev.length > 0 && prev[0].message === message && Date.now() - prev[0].id < 1000) {
                return prev;
            }
            return [newNotification, ...prev].slice(0, 15); // Increased limit to 15
        });
    }, []);

    // Global listener for all toasts
    useEffect(() => {
        const unsubscribe = toast.onChange((payload) => {
            // Only capture when toast is newly added or updated to a final state
            if (payload.status === 'added' || (payload.status === 'updated' && !payload.isLoading)) {
                const { content, type } = payload;
                if (typeof content === 'string') {
                    addNotification(content, type === 'default' ? 'info' : type);
                }
            }
        });

        return () => unsubscribe();
    }, [addNotification]);

    const markAsRead = useCallback((id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }, []);

    const clearNotifications = useCallback(() => {
        setNotifications([]);
    }, []);

    return (
        <NotificationContext.Provider value={{ notifications, addNotification, markAsRead, clearNotifications }}>
            {children}
        </NotificationContext.Provider>
    );
};
