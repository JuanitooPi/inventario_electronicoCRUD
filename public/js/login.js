const API_URL = 'http://localhost:3000/api';

// Verificar si ya está logueado
const token = localStorage.getItem('token');
if (token) {
    window.location.href = 'dashboard.html';
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('errorMessage');
    const loginBtn = document.getElementById('loginBtn');
    
    // Deshabilitar botón
    loginBtn.disabled = true;
    loginBtn.textContent = 'Iniciando sesión...';
    
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Guardar token y datos del usuario
            localStorage.setItem('token', data.token);
            localStorage.setItem('userName', data.usuario.nombre);
            localStorage.setItem('userRole', data.usuario.rol);
            localStorage.setItem('userEmail', data.usuario.email);
            
            // Redirigir al dashboard
            window.location.href = 'dashboard.html';
        } else {
            errorDiv.textContent = `❌ ${data.error}`;
            errorDiv.style.display = 'block';
            document.getElementById('password').value = '';
            
            setTimeout(() => {
                errorDiv.style.display = 'none';
            }, 3000);
        }
    } catch (error) {
        errorDiv.textContent = '❌ Error de conexión con el servidor';
        errorDiv.style.display = 'block';
    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = 'Iniciar Sesión';
    }
});