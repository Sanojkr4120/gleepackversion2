import React, { createContext, useState, useEffect } from 'react';
// Socket.io removed
import api from '../utils/api';

export const SystemContext = createContext();

export const SystemProvider = ({ children }) => {
    const [settings, setSettings] = useState({
        isOrderingDisabled: false,
        occasionName: '',
        occasionMessage: '',
        startDate: null,
        endDate: null
    });
    const [socket, setSocket] = useState(null);

    const fetchSettings = async () => {
        try {
            const { data } = await api.get('/api/admin/settings');
            setSettings(data);
        } catch (error) {
            console.error("Failed to fetch system settings:", error);
        }
    };

    useEffect(() => {
        fetchSettings();

        // Socket.io removed for Vercel deployment compatibility.
        // Vercel serverless functions do not support persistent websocket connections.
        // Future implementation should use Pusher or Ably.

        setSocket(null);

    }, []);

    return (
        <SystemContext.Provider value={{ settings, fetchSettings, socket }}>
            {children}
        </SystemContext.Provider>
    );
};
