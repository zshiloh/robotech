const API_CONFIG = {
    baseURL: 'http://localhost:8080/api',
    endpoints: {
        login: '/auth/login',
        register: '/auth/register',
        logout: '/auth/logout',
        validateToken: '/auth/validate'
    }
};

/**
 * @param {string} url
 * @param {object} options
 * @returns {Promise}
 */
async function fetchAPI(url, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    };

    const token = getToken();
    if (token) {
        defaultOptions.headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(API_CONFIG.baseURL + url, defaultOptions);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Error en la petición');
        }

        return data;
    } catch (error) {
        console.error('Error en fetchAPI:', error);
        throw error;
    }
}

/**
 * @param {string} token
 */
function saveToken(token) {
    localStorage.setItem('auth_token', token);
}

/**
 * @returns {string|null}
 */
function getToken() {
    return localStorage.getItem('auth_token');
}

function removeToken() {
    localStorage.removeItem('auth_token');
}

/**
 * @param {object} credentials
 * @returns {Promise}
 */
async function login(credentials) {
    try {
        const data = await fetchAPI(API_CONFIG.endpoints.login, {
            method: 'POST',
            body: JSON.stringify(credentials)
        });

        if (data.token) {
            saveToken(data.token);
        }

        return data;
    } catch (error) {
        throw error;
    }
}

/**
 * @param {object} userData
 * @returns {Promise}
 */
async function register(userData) {
    try {
        const data = await fetchAPI(API_CONFIG.endpoints.register, {
            method: 'POST',
            body: JSON.stringify(userData)
        });

        return data;
    } catch (error) {
        throw error;
    }
}

async function logout() {
    try {
        await fetchAPI(API_CONFIG.endpoints.logout, {
            method: 'POST'
        });
    } catch (error) {
        console.error('Error en logout:', error);
    } finally {
        removeToken();
        window.location.href = '/html/login.html';
    }
}

/**
 * @returns {Promise<boolean>}
 */
async function validateToken() {
    try {
        const token = getToken();
        if (!token) return false;

        await fetchAPI(API_CONFIG.endpoints.validateToken, {
            method: 'GET'
        });

        return true;
    } catch (error) {
        removeToken();
        return false;
    }
}