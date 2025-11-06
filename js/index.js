document.addEventListener('DOMContentLoaded', function () {
    initIndexPage();
});

function initIndexPage() {
    checkUserSession();
    initLogoutHandler();
}

function checkUserSession() {
    const usuarioStr = localStorage.getItem('usuario');

    if (usuarioStr) {
        try {
            const usuario = JSON.parse(usuarioStr);
            showLoggedInMenu(usuario);
        } catch (error) {
            console.error('Error al parsear usuario:', error);
            localStorage.removeItem('usuario');
        }
    }
}

/**
 * @param {Object} usuario
 */
function showLoggedInMenu(usuario) {
    updateDesktopMenu(usuario);

    updateMobileMenu(usuario);
}

/**
 * @param {Object} usuario
 */
function updateDesktopMenu(usuario) {
    const authLink = document.getElementById('auth-link');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');

    if (authLink && userMenu && userName) {
        authLink.style.display = 'none';
        userMenu.style.display = 'block';
        userName.textContent = `${usuario.nombre} ${usuario.apellido || ''}`;
    }
}

/**
 * @param {Object} usuario
 */
function updateMobileMenu(usuario) {
    const mobileAuthLink = document.getElementById('mobile-auth-link');
    const mobileUserName = document.getElementById('mobile-user-name');
    const mobileDashboard = document.getElementById('mobile-dashboard-item');
    const mobileLogout = document.getElementById('mobile-logout-item');

    if (mobileAuthLink && mobileUserName) {
        mobileAuthLink.parentElement.style.display = 'none';
        mobileUserName.style.display = 'block';
        mobileUserName.innerHTML = `<span style="color: #67e8f9; padding: 10px;">${usuario.nombre} ${usuario.apellido || ''}</span>`;

        if (mobileDashboard) mobileDashboard.style.display = 'block';
        if (mobileLogout) mobileLogout.style.display = 'block';
    }
}

function initLogoutHandler() {
    const logoutLink = document.getElementById('logout-link');

    if (logoutLink) {
        logoutLink.addEventListener('click', function (e) {
            e.preventDefault();
            logout();
        });
    }
}

function logout() {
    if (confirm('¿Estás seguro de cerrar sesión?')) {
        localStorage.removeItem('usuario');
        window.location.reload();
    }
}

window.logout = logout;