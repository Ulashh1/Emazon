/**
 * Centralized Axios instance with Firebase ID token interceptor.
 *
 * Usage:
 *   import { api } from '@/lib/axios';
 *   const res = await api.get('/products');
 *
 * Every request automatically includes the Firebase ID token
 * as an Authorization: Bearer header (if the user is logged in).
 */

import axios from 'axios';
import { auth } from '../config/firebase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ─── Request Interceptor: Attach Firebase ID Token ────────────────────
api.interceptors.request.use(
    async (config) => {
        try {
            const currentUser = auth.currentUser;
            if (currentUser) {
                // getIdToken(true) forces a refresh if the token is expired
                const idToken = await currentUser.getIdToken();
                if (config.headers) {
                    config.headers.Authorization = `Bearer ${idToken}`;
                }
            }
        } catch (error) {
            console.error('Failed to get Firebase ID token:', error);
            // Continue the request without the token — the backend will return 401
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// ─── Response Interceptor: Handle errors ──────────────────────────────
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            const { status, data } = error.response;

            // Log structured error info
            console.error(`API Error [${status}]:`, data?.error || data);

            // If 401 (token expired/invalid), the user needs to re-authenticate
            if (status === 401) {
                console.warn('Authentication token expired or invalid.');
                // Optionally: redirect to login or trigger a re-auth flow
                // window.location.href = '/login';
            }
        } else if (error.request) {
            console.error('No response received from API:', error.request);
        } else {
            console.error('Request setup error:', error.message);
        }

        return Promise.reject(error);
    }
);

export default api;
