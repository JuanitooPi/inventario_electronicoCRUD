// Credenciales predefinidas (sin BD)
const USERS = [
    {
        id: 1,
        username: 'admin@tienda.com',
        password: 'admin123',
        role: 'admin',
        name: 'Administrador'
    },
    {
        id: 2,
        username: 'usuario@tienda.com',
        password: 'usuario123',
        role: 'user',
        name: 'Usuario Regular'
    }
];

// Verificar si ya está logueado
if (sessionStorage.getItem('isLoggedIn') === 'true') {
    window.location.href = 'dashboard.html';
}

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('errorMessage');
    
    // Buscar usuario
    const user = USERS.find(u => u.username === username && u.password === password);
    
    if (user) {
        // Guardar sesión
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('userName', user.name);
        sessionStorage.setItem('userRole', user.role);
        sessionStorage.setItem('userEmail', user.username);
        
        // Redirigir al dashboard
        window.location.href = 'dashboard.html';
    } else {
        // Mostrar error
        errorDiv.textContent = '❌ Usuario o contraseña incorrectos';
        errorDiv.style.display = 'block';
        
        // Limpiar campos
        document.getElementById('password').value = '';
        
        // Ocultar error después de 3 segundos
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 3000);
    }
});