const DASHBOARD_CONFIG = {
    apiUrl: 'http://localhost:8080/api',
    loginUrl: './login.html'
};

document.addEventListener('DOMContentLoaded', function () {
    initDashboard();
});

function initDashboard() {
    const usuario = checkAuthentication();
    if (!usuario) return;

    updateUserInfo(usuario);
    showCardsByRole(usuario.rol.nombreRol);
    loadQuickStats();
    attachCardEvents();
}

/**
 * @returns {Object|null}
 */
function checkAuthentication() {
    const usuarioStr = localStorage.getItem('usuario');

    if (!usuarioStr) {
        window.location.href = DASHBOARD_CONFIG.loginUrl;
        return null;
    }

    try {
        return JSON.parse(usuarioStr);
    } catch (error) {
        console.error('Error al parsear usuario:', error);
        localStorage.removeItem('usuario');
        window.location.href = DASHBOARD_CONFIG.loginUrl;
        return null;
    }
}

/**
 * @param {Object} usuario
 */
function updateUserInfo(usuario) {
    const welcomeText = document.getElementById('welcome-text');
    const roleBadge = document.getElementById('role-badge');

    if (welcomeText) {
        welcomeText.textContent = `Bienvenido, ${usuario.nombre} ${usuario.apellido || ''}`;
    }

    if (roleBadge) {
        roleBadge.textContent = usuario.rol.nombreRol;
    }
}

/**
 * @param {string} userRole
 */
function showCardsByRole(userRole) {
    const allCards = document.querySelectorAll('.dashboard-card');
    
    allCards.forEach(card => {
        const cardRoles = card.getAttribute('data-roles');
        
        if (!cardRoles) {
            card.style.display = 'none';
            return;
        }

        const rolesArray = cardRoles.split(',').map(r => r.trim());
        
        if (rolesArray.includes(userRole)) {
            card.style.display = 'flex';
            
            const descriptions = card.querySelectorAll('[data-role-text]');
            descriptions.forEach(desc => {
                const descRole = desc.getAttribute('data-role-text');
                desc.style.display = (descRole === userRole) ? 'block' : 'none';
            });
        } else {
            card.style.display = 'none';
        }
    });
}

function attachCardEvents() {
    const actionCards = document.querySelectorAll('[data-action]');
    
    actionCards.forEach(card => {
        const action = card.getAttribute('data-action');
        
        if (action && typeof window[action] === 'function') {
            card.style.cursor = 'pointer';
            card.addEventListener('click', function(e) {
                e.preventDefault();
                window[action]();
            });
        }
    });
}

async function loadQuickStats() {
    try {
        const [categorias, clubes] = await Promise.all([
            fetch(`${DASHBOARD_CONFIG.apiUrl}/categorias`)
                .then(r => r.json())
                .catch(() => []),
            fetch(`${DASHBOARD_CONFIG.apiUrl}/clubes`)
                .then(r => r.json())
                .catch(() => [])
        ]);

        const totalCategorias = Array.isArray(categorias) ? categorias.length : 0;
        const clubesActivos = Array.isArray(clubes) 
            ? clubes.filter(c => c.estado === 'Activo').length 
            : 0;
        const clubesPendientes = Array.isArray(clubes) 
            ? clubes.filter(c => c.estado === 'Pendiente').length 
            : 0;

        updateStatValue('stat-categorias', totalCategorias);
        updateStatValue('stat-clubes-activos', clubesActivos);
        updateStatValue('stat-clubes-pendientes', clubesPendientes);

    } catch (error) {
        console.error('Error al cargar estadísticas:', error);
    }
}

/**
 * @param {string} statId
 * @param {number} value
 */
function updateStatValue(statId, value) {
    const statCard = document.getElementById(statId);
    if (statCard) {
        const valueElement = statCard.querySelector('.stat-value');
        if (valueElement) {
            valueElement.textContent = value;
        }
    }
}

function verTodosLosClubes() {
    alert('Abriendo lista de todos los clubes...\n(Función en desarrollo)');
}

function verCompetidores() {
    alert('Abriendo lista de competidores...\n(Función en desarrollo)');
}

function verMisCompetidores() {
    alert('Abriendo mis competidores...\n(Función en desarrollo)');
}

function verInfoClub() {
    alert('Mostrando información del club...\n(Función en desarrollo)');
}

function verEstadisticas() {
    alert('Abriendo estadísticas...\n(Función en desarrollo)');
}

function verMisCompetencias() {
    alert('Abriendo mis competencias...\n(Función en desarrollo)');
}

function verRankings() {
    alert('Abriendo rankings...\n(Función en desarrollo)');
}

function verPerfil() {
    alert('Abriendo perfil...\n(Función en desarrollo)');
}

function registrarResultados() {
    alert('Función en desarrollo');
}

function logout() {
    if (confirm('¿Estás seguro de cerrar sesión?')) {
        localStorage.removeItem('usuario');
        window.location.href = DASHBOARD_CONFIG.loginUrl;
    }
}

window.logout = logout;