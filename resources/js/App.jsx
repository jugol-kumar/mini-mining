import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Home from './Pages/Home';
import Login from './Pages/Login';
import Register from './Pages/Register';
import AdminDashboard from './Pages/AdminDashboard';
import AdminTasks from './Pages/AdminTasks';
import AdminUsers from './Pages/AdminUsers';
import AdminWithdraws from './Pages/AdminWithdraws';
import AdminAnalytics from './Pages/AdminAnalytics';
import AdminSettings from './Pages/AdminSettings';
import Withdraw from './Pages/Withdraw';
import Transactions from './Pages/Transactions';

const App = () => {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
    const token = localStorage.getItem('auth_token');

    const ProtectedRoute = ({ children }) => {
        return token ? children : <Navigate to="/login" />;
    };

    const AdminRoute = ({ children }) => {
        const isAdmin = user?.role === 'admin';
        return token && isAdmin ? children : <Navigate to="/" />;
    };

    return (
        <BrowserRouter>
            <Toaster
                position="top-center"
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: '#fff',
                        color: '#1f2937',
                        fontWeight: '600',
                        fontSize: '14px',
                        borderRadius: '24px',
                        padding: '16px 24px',
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                    },
                    success: {
                        iconTheme: {
                            primary: '#10b981',
                            secondary: '#fff',
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: '#ef4444',
                            secondary: '#fff',
                        },
                    },
                }}
            />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Protected User Routes */}
                <Route path="/withdraw" element={<ProtectedRoute><Withdraw /></ProtectedRoute>} />
                <Route path="/transactions" element={<ProtectedRoute><Transactions /></ProtectedRoute>} />

                {/* Admin Routes */}
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="/admin/tasks" element={<AdminRoute><AdminTasks /></AdminRoute>} />
                <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
                <Route path="/admin/withdraws" element={<AdminRoute><AdminWithdraws /></AdminRoute>} />
                <Route path="/admin/analytics" element={<AdminRoute><AdminAnalytics /></AdminRoute>} />
                <Route path="/admin/settings" element={<AdminRoute><AdminSettings /></AdminRoute>} />
            </Routes>
        </BrowserRouter>
    );
};

export default App;