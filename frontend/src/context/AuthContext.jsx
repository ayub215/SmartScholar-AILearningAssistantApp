import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Cleanup old localStorage if it exists, so we don't have mixed states
        localStorage.removeItem('user');

        const storedUser = sessionStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        sessionStorage.setItem('user', JSON.stringify(data));
        setUser(data);
        return data;
    };

    const signup = async (username, email, password) => {
        const { data } = await api.post('/auth/signup', { username, email, password });
        sessionStorage.setItem('user', JSON.stringify(data));
        setUser(data);
        return data;
    };

    const logout = () => {
        sessionStorage.removeItem('user');
        setUser(null);
    };

    const updateProfile = async (userData) => {
        const { data } = await api.put('/auth/profile', userData);
        // data contains updated user with token
        sessionStorage.setItem('user', JSON.stringify(data));
        setUser(data);
        return data;
    };

    const value = {
        user,
        loading,
        login,
        signup,
        logout,
        updateProfile,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
