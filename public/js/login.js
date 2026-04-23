// ============================================
// CONFIGURACIÓN INICIAL
// ============================================

const API_URL = 'http://localhost:3000/api';

// Verificar si ya está logueado (token válido)
const token = localStorage.getItem('token');
if (token) {
    // Si hay token, redirigir directamente al dashboard
    window.location.href = '/dashboard';
}

// ============================================
// ELEMENTOS DEL DOM
// ============================================

const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');
const errorDiv = document.getElementById('errorMessage');

// ============================================
// FUNCIÓN PARA MOSTRAR ERRORES
// ============================================

function showError(message) {
    errorDiv.textContent = `❌ ${message}`;
    errorDiv.style.display = 'block';
    
    // Ocultar error después de 4 segundos
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 4000);
}

// ============================================
// FUNCIÓN PARA LIMPIAR FORMULARIO
// ============================================

function clearForm() {
    emailInput.value = '';
    passwordInput.value = '';
    passwordInput.focus();
}

// ============================================
// FUNCIÓN PARA GUARDAR SESIÓN
// ============================================

function saveSession(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('userName', data.usuario.nombre);
    localStorage.setItem('userRole', data.usuario.rol);
    localStorage.setItem('userEmail', data.usuario.email);
    localStorage.setItem('userId', data.usuario.id);
}

// ============================================
// MANEJAR INICIO DE SESIÓN
// ============================================

async function handleLogin(email, password) {
    // Deshabilitar botón mientras se procesa
    loginBtn.disabled = true;
    const originalText = loginBtn.textContent;
    loginBtn.textContent = '🔄 Iniciando sesión...';
    
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Login exitoso
            saveSession(data);
            
            // Mostrar mensaje de éxito
            alert(`✅ ¡Bienvenido ${data.usuario.nombre}!`);
            
            // Redirigir al dashboard
            window.location.href = '/dashboard';
        } else {
            // Login fallido
            showError(data.error || 'Credenciales incorrectas');
            clearForm();
        }
    } catch (error) {
        console.error('Error en login:', error);
        showError('Error de conexión con el servidor. Verifica que el servidor esté corriendo.');
        clearForm();
    } finally {
        // Rehabilitar botón
        loginBtn.disabled = false;
        loginBtn.textContent = originalText;
    }
}

// ============================================
// VALIDAR FORMULARIO
// ============================================

function validateForm(email, password) {
    if (!email || !password) {
        showError('Por favor, completa todos los campos');
        return false;
    }
    
    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showError('Ingresa un correo electrónico válido');
        return false;
    }
    
    if (password.length < 6) {
        showError('La contraseña debe tener al menos 6 caracteres');
        return false;
    }
    
    return true;
}

// ============================================
// REDIRIGIR A REGISTRO
// ============================================

function goToRegister() {
    window.location.href = '/registro';
}

// ============================================
// EVENTO SUBMIT DEL FORMULARIO
// ============================================

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    
    // Validar campos
    if (!validateForm(email, password)) {
        return;
    }
    
    // Intentar login
    await handleLogin(email, password);
});

// ============================================
// EVENTO PARA TECLA ENTER
// ============================================

passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        loginForm.dispatchEvent(new Event('submit'));
    }
});

// ============================================
// MOSTRAR MENSAJE DE BIENVENIDA EN CONSOLA
// ============================================

console.log('✅ Página de login cargada');
console.log('📝 Credenciales de prueba:');
console.log('   Admin: admin@tienda.com / admin123');
console.log('   Usuario: usuario@tienda.com / usuario123');
console.log('   O regístrate como nuevo usuario');