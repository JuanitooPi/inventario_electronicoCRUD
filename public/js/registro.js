const API_URL = 'http://localhost:3000/api';

document.getElementById('registroForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const nombre = document.getElementById('nombre').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    const registroBtn = document.getElementById('registroBtn');
    
    // Validar contraseñas
    if (password !== confirmPassword) {
        errorDiv.textContent = '❌ Las contraseñas no coinciden';
        errorDiv.style.display = 'block';
        setTimeout(() => errorDiv.style.display = 'none', 3000);
        return;
    }
    
    if (password.length < 6) {
        errorDiv.textContent = '❌ La contraseña debe tener al menos 6 caracteres';
        errorDiv.style.display = 'block';
        setTimeout(() => errorDiv.style.display = 'none', 3000);
        return;
    }
    
    // Deshabilitar botón
    registroBtn.disabled = true;
    registroBtn.textContent = 'Registrando...';
    
    try {
        const response = await fetch(`${API_URL}/registro`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Mostrar éxito
            successDiv.textContent = '✅ ¡Registro exitoso! Redirigiendo...';
            successDiv.style.display = 'block';
            
            // Guardar token y redirigir
            localStorage.setItem('token', data.token);
            localStorage.setItem('userName', data.usuario.nombre);
            localStorage.setItem('userRole', data.usuario.rol);
            localStorage.setItem('userEmail', data.usuario.email);
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
        } else {
            errorDiv.textContent = `❌ ${data.error}`;
            errorDiv.style.display = 'block';
            setTimeout(() => errorDiv.style.display = 'none', 3000);
        }
    } catch (error) {
        errorDiv.textContent = '❌ Error de conexión con el servidor';
        errorDiv.style.display = 'block';
    } finally {
        registroBtn.disabled = false;
        registroBtn.textContent = 'Registrarse';
    }
});