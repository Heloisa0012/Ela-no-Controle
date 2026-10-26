/**
 * Ela no Controle - API Client
 * Communicates with PHP backend
 */

window.Api = (function() {
    'use strict';

    // Relative + PATH_INFO: works at the domain root or in any subfolder, no Apache rewrite needed
    const BASE_URL = 'api/router.php';
    let authToken = null;
    let refreshToken = null;

    // Token management
    function setTokens(access, refresh) {
        authToken = access;
        refreshToken = refresh;
        if (access) {
            localStorage.setItem('elanc_token', access);
        }
        if (refresh) {
            localStorage.setItem('elanc_refresh', refresh);
        }
    }

    function clearTokens() {
        authToken = null;
        refreshToken = null;
        localStorage.removeItem('elanc_token');
        localStorage.removeItem('elanc_refresh');
    }

    function loadTokens() {
        authToken = localStorage.getItem('elanc_token');
        refreshToken = localStorage.getItem('elanc_refresh');
    }

    function getAuthHeader() {
        return authToken ? { 'Authorization': `Bearer ${authToken}` } : {};
    }

    // Core request function
    async function request(endpoint, options = {}) {
        const url = `${BASE_URL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeader(),
                ...options.headers
            },
            ...options
        };

        if (options.body && !(options.body instanceof FormData)) {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(url, config);

            // Handle token refresh on 401
            if (response.status === 401 && refreshToken && !options._retry) {
                const refreshed = await refreshAccessToken();
                if (refreshed) {
                    config.headers['Authorization'] = `Bearer ${authToken}`;
                    return fetch(url, config);
                } else {
                    // Refresh failed, logout
                    window.Auth.logout();
                    throw new Error('Session expired');
                }
            }

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new ApiError(response.status, data.message || 'Request failed', data);
            }

            return data;
        } catch (error) {
            if (error instanceof ApiError) throw error;

            // Network error
            if (!navigator.onLine) {
                throw new ApiError(0, 'Você está offline. Verifique sua conexão.', { offline: true });
            }
            throw new ApiError(0, 'Erro de conexão. Tente novamente.', { network: true });
        }
    }

    async function refreshAccessToken() {
        try {
            const response = await fetch(`${BASE_URL}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh_token: refreshToken })
            });

            if (response.ok) {
                const data = await response.json();
                if (data.access_token) {
                    setTokens(data.access_token, data.refresh_token || refreshToken);
                    return true;
                }
            }
        } catch (e) {
            console.error('Token refresh failed:', e);
        }
        return false;
    }

    // ApiError class
    class ApiError extends Error {
        constructor(status, message, data) {
            super(message);
            this.name = 'ApiError';
            this.status = status;
            this.data = data;
        }
    }

    // Auth endpoints
    const auth = {
        login: (email, password, pinCoacao = null) =>
            request('/auth/login', {
                method: 'POST',
                body: { email, password, pin_coacao: pinCoacao }
            }),

        register: (data) =>
            request('/auth/register', {
                method: 'POST',
                body: data
            }),

        logout: () =>
            request('/auth/logout', { method: 'POST' }),

        me: () =>
            request('/auth/me'),

        coercionCheck: (pin) =>
            request('/auth/coercion-check', {
                method: 'POST',
                body: { pin }
            })
    };

    // Finances endpoints
    const financas = {
        list: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return request(`/financas${query ? '?' + query : ''}`);
        },

        get: (id) =>
            request(`/financas/${id}`),

        create: (data) =>
            request('/financas', {
                method: 'POST',
                body: data
            }),

        update: (id, data) =>
            request(`/financas/${id}`, {
                method: 'PUT',
                body: data
            }),

        delete: (id) =>
            request(`/financas/${id}`, {
                method: 'DELETE'
            }),

        summary: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return request(`/financas/resumo${query ? '?' + query : ''}`);
        }
    };

    // Goals endpoints
    const metas = {
        list: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return request(`/metas${query ? '?' + query : ''}`);
        },

        get: (id) =>
            request(`/metas/${id}`),

        create: (data) =>
            request('/metas', {
                method: 'POST',
                body: data
            }),

        update: (id, data) =>
            request(`/metas/${id}`, {
                method: 'PUT',
                body: data
            }),

        delete: (id) =>
            request(`/metas/${id}`, {
                method: 'DELETE'
            }),

        progress: (id, value) =>
            request(`/metas/${id}/progresso`, {
                method: 'POST',
                body: { valor_atual: value }
            }),

        listProgress: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return request(`/metas${query ? '?' + query : ''}`);
        }
    };

    // Health endpoints
    const saude = {
        list: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return request(`/saude${query ? '?' + query : ''}`);
        },

        get: (id) =>
            request(`/saude/${id}`),

        create: (data) =>
            request('/saude', {
                method: 'POST',
                body: data
            }),

        update: (id, data) =>
            request(`/saude/${id}`, {
                method: 'PUT',
                body: data
            }),

        delete: (id) =>
            request(`/saude/${id}`, {
                method: 'DELETE'
            }),

        calendar: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return request(`/saude/calendario${query ? '?' + query : ''}`);
        }
    };

    // Support Network endpoints
    const rede = {
        list: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return request(`/rede-apoio${query ? '?' + query : ''}`);
        },

        nearby: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return request(`/rede-apoio/proximos${query ? '?' + query : ''}`);
        }
    };

    // Mural endpoints
    const mural = {
        list: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return request(`/mural${query ? '?' + query : ''}`);
        },

        get: (id) =>
            request(`/mural/${id}`)
    };

    // Logistics endpoints
    const logistica = {
        list: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return request(`/logistica${query ? '?' + query : ''}`);
        },

        get: (id) =>
            request(`/logistica/${id}`),

        create: (data) =>
            request('/logistica', {
                method: 'POST',
                body: data
            }),

        update: (id, data) =>
            request(`/logistica/${id}`, {
                method: 'PUT',
                body: data
            }),

        delete: (id) =>
            request(`/logistica/${id}`, {
                method: 'DELETE'
            })
    };

    // Safe Vault endpoints
    const cofre = {
        list: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return request(`/cofre${query ? '?' + query : ''}`);
        },

        get: (id) =>
            request(`/cofre/${id}`),

        create: (formData) =>
            request('/cofre', {
                method: 'POST',
                body: formData,
                headers: {} // Let browser set Content-Type for FormData
            }),

        update: (id, data) =>
            request(`/cofre/${id}`, {
                method: 'PUT',
                body: data
            }),

        delete: (id) =>
            request(`/cofre/${id}`, {
                method: 'DELETE'
            }),

        download: (id, password) =>
            request(`/cofre/${id}/download`, {
                method: 'POST',
                body: { password }
            })
    };

    // Preferences endpoints
    const preferencias = {
        get: () =>
            request('/preferencias'),

        update: (data) =>
            request('/preferencias', {
                method: 'PUT',
                body: data
            })
    };

    // Onboarding (Funil) endpoints
    const funil = {
        get: () =>
            request('/funil'),

        update: (data) =>
            request('/funil', {
                method: 'PUT',
                body: data
            })
    };

    // Health check
    async function health() {
        return request('/health');
    }

    // Initialize tokens on load
    loadTokens();

    return {
        request,
        setTokens,
        clearTokens,
        loadTokens,
        getAuthHeader,
        auth,
        financas,
        metas,
        saude,
        rede,
        mural,
        logistica,
        cofre,
        preferencias,
        funil,
        health,
        ApiError
    };
})();