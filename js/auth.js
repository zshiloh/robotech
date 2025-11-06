const AUTH_CONFIG = {
    apiUrl: 'http://localhost:8080/api',
    endpoints: {
        login: '/auth/login',
        register: '/usuarios'
    },
    redirects: {
        'Administrador': '../html/dashboard.html',
        'Representante': '../index.html',
        'Organizador': '../index.html',
        'Jurado': '../index.html',
        'Competidor': '../index.html',
        'default': '../index.html'
    },
    validation: {
        minPasswordLength: 8,
        emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        passwordRegex: {
            hasUpperCase: /[A-Z]/,
            hasLowerCase: /[a-z]/,
            hasNumbers: /\d/,
            hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/
        },
        messageTimeout: 3000
    }
};

class AuthManager {
    constructor() {
        this.messageElement = null;
        this.init();
    }

    init() {
        this.initLoginForm();
        this.initRegisterForm();
        this.initPasswordToggles();
        this.initPasswordValidation();
    }

    initLoginForm() {
        const loginForm = document.getElementById('loginForm');
        if (!loginForm) return;

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleLogin();
        });
    }

    async handleLogin() {
        const credentials = this.getLoginCredentials();

        if (!this.validateLoginFields(credentials)) {
            return;
        }

        const submitBtn = document.getElementById('btn-submit-login');
        this.setButtonLoading(submitBtn, true, 'Iniciando sesión...');

        try {
            const response = await fetch(`${AUTH_CONFIG.apiUrl}${AUTH_CONFIG.endpoints.login}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    correo: credentials.email,
                    password: credentials.password
                })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                this.handleLoginSuccess(data);
            } else {
                const errorMessage = this.getLoginErrorMessage(response.status, data);
                this.showMessage(errorMessage, 'error');
                this.setButtonLoading(submitBtn, false, 'Iniciar Sesión');
            }

        } catch (error) {
            console.error('Error de conexión:', error);
            this.showMessage('No se pudo conectar con el servidor. Verifica que el backend esté corriendo.', 'error');
            this.setButtonLoading(submitBtn, false, 'Iniciar Sesión');
        }
    }

    getLoginCredentials() {
        return {
            email: document.getElementById('email')?.value || '',
            password: document.getElementById('password')?.value || ''
        };
    }

    validateLoginFields(credentials) {
        if (!credentials.email || !credentials.password) {
            this.showMessage('Por favor completa todos los campos', 'error');
            return false;
        }

        if (!this.isValidEmail(credentials.email)) {
            this.showMessage('Por favor ingresa un correo válido', 'error');
            return false;
        }

        return true;
    }

    getLoginErrorMessage(status, data) {
        const errorMessages = {
            401: 'Credenciales incorrectas. Verifica tu correo y contraseña.',
            404: 'El correo ingresado no está registrado.',
            403: 'Acceso denegado. Tu cuenta puede estar inactiva.',
            500: 'Error interno del servidor. Intenta más tarde.'
        };

        return errorMessages[status] || data.message || 'Error al iniciar sesión';
    }

    handleLoginSuccess(data) {
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
        this.showMessage('¡Inicio de sesión exitoso!', 'success');

        setTimeout(() => {
            const rol = data.usuario.rol.nombreRol;
            const redirectUrl = AUTH_CONFIG.redirects[rol] || AUTH_CONFIG.redirects.default;
            window.location.href = redirectUrl;
        }, 1000);
    }

    initRegisterForm() {
        const registerForm = document.getElementById('registerForm');
        if (!registerForm) return;

        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleRegister();
        });
    }

    async handleRegister() {
        const userData = this.getRegisterData();
        const validationError = this.validateRegisterData(userData);

        if (validationError) {
            this.showMessage(validationError, 'error');
            return;
        }

        const submitBtn = document.getElementById('btn-submit-register');
        this.setButtonLoading(submitBtn, true, 'Creando cuenta...');

        try {
            const response = await fetch(`${AUTH_CONFIG.apiUrl}${AUTH_CONFIG.endpoints.register}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    correo: userData.email,
                    password: userData.password,
                    nombre: userData.firstName,
                    apellido: userData.lastName,
                    telefono: userData.phone,
                    rol: { idRol: parseInt(userData.role) },
                    activo: true
                })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                this.handleRegisterSuccess();
            } else {
                const errorMessage = this.getRegisterErrorMessage(response.status, data);
                this.showMessage(errorMessage, 'error');
                this.setButtonLoading(submitBtn, false, 'Crear Cuenta');
            }

        } catch (error) {
            console.error('Error de conexión:', error);
            this.showMessage('No se pudo conectar con el servidor. Verifica que el backend esté corriendo.', 'error');
            this.setButtonLoading(submitBtn, false, 'Crear Cuenta');
        }
    }

    getRegisterData() {
        return {
            firstName: document.getElementById('firstName')?.value || '',
            lastName: document.getElementById('lastName')?.value || '',
            email: document.getElementById('email')?.value || '',
            phone: document.getElementById('phone')?.value || '',
            password: document.getElementById('password')?.value || '',
            confirmPassword: document.getElementById('confirmPassword')?.value || '',
            role: document.getElementById('role')?.value || '',
            termsAccepted: document.getElementById('terms')?.checked || false
        };
    }

    validateRegisterData(userData) {
        if (!userData.firstName || !userData.lastName || !userData.email ||
            !userData.phone || !userData.password || !userData.confirmPassword || !userData.role) {
            return 'Por favor completa todos los campos';
        }

        if (!this.isValidEmail(userData.email)) {
            return 'Por favor ingresa un correo válido';
        }

        if (!this.isValidPhone(userData.phone)) {
            return 'Por favor ingresa un número de teléfono válido (mínimo 9 dígitos)';
        }

        if (userData.password !== userData.confirmPassword) {
            return 'Las contraseñas no coinciden';
        }

        const passwordValidation = this.validatePasswordStrength(userData.password);
        if (!passwordValidation.isValid) {
            return passwordValidation.message;
        }

        if (!userData.termsAccepted) {
            return 'Debes aceptar los términos y condiciones';
        }

        return null;
    }

    validatePasswordStrength(password) {
        const { minPasswordLength, passwordRegex } = AUTH_CONFIG.validation;

        if (password.length < minPasswordLength) {
            return {
                isValid: false,
                message: `La contraseña debe tener al menos ${minPasswordLength} caracteres`
            };
        }

        if (!passwordRegex.hasUpperCase.test(password)) {
            return {
                isValid: false,
                message: 'La contraseña debe incluir al menos una letra mayúscula (A-Z)'
            };
        }

        if (!passwordRegex.hasLowerCase.test(password)) {
            return {
                isValid: false,
                message: 'La contraseña debe incluir al menos una letra minúscula (a-z)'
            };
        }

        if (!passwordRegex.hasNumbers.test(password)) {
            return {
                isValid: false,
                message: 'La contraseña debe incluir al menos un número (0-9)'
            };
        }

        if (!passwordRegex.hasSpecialChar.test(password)) {
            return {
                isValid: false,
                message: 'La contraseña debe incluir al menos un símbolo especial (!@#$%^&*)'
            };
        }

        return { isValid: true, message: 'Contraseña válida' };
    }

    getRegisterErrorMessage(status, data) {
        if (data.message) {
            if (data.message.toLowerCase().includes('correo') ||
                data.message.toLowerCase().includes('email') ||
                data.message.toLowerCase().includes('ya existe') ||
                data.message.toLowerCase().includes('duplicado')) {
                return 'El correo electrónico ya está registrado. Por favor usa otro correo.';
            }

            if (data.message.toLowerCase().includes('teléfono') ||
                data.message.toLowerCase().includes('telefono') ||
                data.message.toLowerCase().includes('phone')) {
                return 'El número de teléfono ya está registrado. Por favor usa otro número.';
            }
        }

        const errorMessages = {
            409: 'El correo electrónico o teléfono ya está registrado.',
            400: 'Datos inválidos. Por favor verifica la información.',
            500: 'Error interno del servidor. Intenta más tarde.'
        };

        return errorMessages[status] || data.message || 'Error al crear la cuenta';
    }

    handleRegisterSuccess() {
        this.showMessage('¡Registro exitoso! Redirigiendo al login...', 'success');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    }

    initPasswordValidation() {
        const confirmPasswordInput = document.getElementById('confirmPassword');
        if (!confirmPasswordInput) return;

        confirmPasswordInput.addEventListener('input', () => {
            this.validatePasswordMatch();
        });
    }

    validatePasswordMatch() {
        // Comentado para no mostrar error mientras escribe
    }

    updatePasswordStrengthIndicator() {
        // Comentado para no mostrar indicador mientras escribe
    }

    isValidEmail(email) {
        return AUTH_CONFIG.validation.emailRegex.test(email);
    }

    isValidPhone(phone) {
        const cleanPhone = phone.replace(/[\s\-()]/g, '');

        const phoneRegex = /^(\+)?(\d{1,3})?[\s\-]?\d{9,}$/;
        return phoneRegex.test(cleanPhone) && cleanPhone.length >= 9;
    }

    setButtonLoading(button, isLoading, text) {
        if (!button) return;
        button.disabled = isLoading;
        button.textContent = text;
    }

    showMessage(message, type = 'info') {
        if (!this.messageElement) {
            this.messageElement = document.createElement('div');
            this.messageElement.id = 'auth-message';
            this.messageElement.className = 'message-notification';
            document.body.appendChild(this.messageElement);
        }

        this.messageElement.className = `message-notification message-${type}`;
        this.messageElement.textContent = message;
        this.messageElement.classList.add('show');

        setTimeout(() => {
            this.hideMessage();
        }, AUTH_CONFIG.validation.messageTimeout);
    }

    hideMessage() {
        if (!this.messageElement) return;

        this.messageElement.classList.remove('show');
        this.messageElement.classList.add('hide');

        setTimeout(() => {
            this.messageElement.classList.remove('hide');
        }, 300);
    }

    initPasswordToggles() {
        document.querySelectorAll('.toggle-password').forEach(toggleBtn => {
            toggleBtn.addEventListener('click', (e) => {
                this.togglePasswordVisibility(e.currentTarget);
            });
        });
    }

    togglePasswordVisibility(toggleBtn) {
        const targetId = toggleBtn.getAttribute('data-target');
        const input = document.getElementById(targetId);

        if (!input) return;

        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        toggleBtn.classList.toggle('password-visible', isPassword);
        toggleBtn.setAttribute('aria-label', isPassword ? 'Ocultar contraseña' : 'Mostrar contraseña');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AuthManager();
});