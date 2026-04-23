// ============================================
// VERIFICACIÓN DE AUTENTICACIÓN CON JWT
// ============================================

// Obtener token del localStorage
const token = localStorage.getItem('token');

// Verificar autenticación - Si no hay token, redirigir al login
if (!token) {
    window.location.href = '/';
}

// Mostrar información del usuario desde localStorage
document.getElementById('userName').textContent = localStorage.getItem('userName') || 'Usuario';
document.getElementById('userRole').textContent = localStorage.getItem('userRole') || 'usuario';

// ============================================
// CONFIGURACIÓN INICIAL
// ============================================

const API_URL = 'http://localhost:3000/api';

// Elementos del DOM
const productForm = document.getElementById('productForm');
const productsList = document.getElementById('productsList');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const productIdInput = document.getElementById('productId');

let isEditing = false;

// ============================================
// FUNCIÓN PARA FETCH CON AUTENTICACIÓN
// ============================================

async function fetchWithAuth(url, options = {}) {
    const defaultOptions = {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    finalOptions.headers = { ...defaultOptions.headers, ...options.headers };
    
    try {
        const response = await fetch(url, finalOptions);
        
        // Si el token es inválido o expiró (401)
        if (response.status === 401) {
            localStorage.clear();
            alert('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
            window.location.href = '/';
        }
        
        return response;
    } catch (error) {
        console.error('Error en fetchWithAuth:', error);
        throw error;
    }
}

// ============================================
// FUNCIÓN DE LOGOUT
// ============================================

function logout() {
    localStorage.clear();
    window.location.href = '/';
}

// ============================================
// CARGAR PRODUCTOS DESDE LA API
// ============================================

async function loadProducts() {
    try {
        productsList.innerHTML = '<div class="loading">🔄 Cargando productos...</div>';
        const response = await fetchWithAuth(`${API_URL}/productos`);
        const products = await response.json();
        
        if (!response.ok) throw new Error(products.error || 'Error al cargar productos');
        
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
        productsList.innerHTML = `<div class="error">❌ Error: ${error.message}</div>`;
    }
}

// ============================================
// MOSTRAR PRODUCTOS EN EL GRID
// ============================================

function displayProducts(products) {
    if (products.length === 0) {
        productsList.innerHTML = '<div class="error">📭 No hay productos registrados</div>';
        return;
    }
    
    productsList.innerHTML = products.map(product => `
        <div class="product-card">
            <img 
                src="${product.imagen || 'https://placehold.co/600x400?text=Sin+Imagen'}" 
                alt="${escapeHtml(product.nombre)}"
                onerror="this.src='https://placehold.co/600x400?text=Imagen+no+disponible'"
            >
            <h3>${escapeHtml(product.nombre)}</h3>
            <div class="price">💰 S/ ${parseFloat(product.precio).toFixed(2)}</div>
            <div class="stock ${product.stock < 5 ? 'low' : ''}">
                📦 Stock: ${product.stock} unidades
                ${product.stock < 5 ? ' ⚠️ Stock bajo' : ''}
            </div>
            <small style="color:#999;">ID: ${product.id}</small>
            <div class="product-actions">
                <button class="btn-edit" onclick="editProduct(${product.id})">✏️ Editar</button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})">🗑️ Eliminar</button>
            </div>
        </div>
    `).join('');
}

// ============================================
// CREAR O ACTUALIZAR PRODUCTO
// ============================================

async function handleSubmit(e) {
    e.preventDefault();
    
    const productData = {
        nombre: document.getElementById('nombre').value.trim(),
        precio: parseFloat(document.getElementById('precio').value),
        stock: parseInt(document.getElementById('stock').value),
        imagen: document.getElementById('imagen').value.trim()
    };
    
    // Validaciones
    if (!productData.nombre) {
        alert('❌ El nombre del producto es obligatorio');
        return;
    }
    
    if (isNaN(productData.precio) || productData.precio <= 0) {
        alert('❌ Ingrese un precio válido');
        return;
    }
    
    if (isNaN(productData.stock) || productData.stock < 0) {
        alert('❌ Ingrese un stock válido');
        return;
    }
    
    // Deshabilitar botón mientras se procesa
    const submitButton = submitBtn;
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = '⏳ Procesando...';
    
    try {
        let response;
        
        if (isEditing) {
            const id = productIdInput.value;
            response = await fetchWithAuth(`${API_URL}/productos/${id}`, {
                method: 'PUT',
                body: JSON.stringify(productData)
            });
            
            if (response.ok) {
                alert('✅ Producto actualizado exitosamente');
            }
        } else {
            response = await fetchWithAuth(`${API_URL}/productos`, {
                method: 'POST',
                body: JSON.stringify(productData)
            });
            
            if (response.ok) {
                alert('✅ Producto creado exitosamente');
            }
        }
        
        if (response.ok) {
            resetForm();
            loadProducts();
        } else {
            const error = await response.json();
            alert('❌ Error: ' + (error.error || 'No se pudo guardar el producto'));
        }
    } catch (error) {
        console.error('Error en handleSubmit:', error);
        alert('❌ Error al guardar el producto: ' + error.message);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    }
}

// ============================================
// EDITAR PRODUCTO
// ============================================

async function editProduct(id) {
    try {
        const response = await fetchWithAuth(`${API_URL}/productos/${id}`);
        
        if (!response.ok) {
            throw new Error('No se pudo cargar el producto');
        }
        
        const product = await response.json();
        
        // Llenar formulario
        productIdInput.value = product.id;
        document.getElementById('nombre').value = product.nombre;
        document.getElementById('precio').value = product.precio;
        document.getElementById('stock').value = product.stock;
        document.getElementById('imagen').value = product.imagen || '';
        
        // Cambiar modo a edición
        formTitle.textContent = '✏️ Editar Producto';
        submitBtn.textContent = '💾 Actualizar Producto';
        cancelBtn.style.display = 'inline-block';
        isEditing = true;
        
        // Scroll suave al formulario
        document.querySelector('.form-container').scrollIntoView({ 
            behavior: 'smooth' 
        });
        
    } catch (error) {
        console.error('Error en editProduct:', error);
        alert('❌ Error al cargar el producto para editar: ' + error.message);
    }
}

// ============================================
// ELIMINAR PRODUCTO
// ============================================

async function deleteProduct(id) {
    // Confirmar eliminación
    const confirmar = confirm('⚠️ ¿Estás seguro de que quieres eliminar este producto?\n\nEsta acción no se puede deshacer.');
    
    if (!confirmar) return;
    
    try {
        const response = await fetchWithAuth(`${API_URL}/productos/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('✅ Producto eliminado exitosamente');
            loadProducts(); // Recargar la lista
        } else {
            const error = await response.json();
            alert('❌ Error: ' + (error.error || 'No se pudo eliminar el producto'));
        }
    } catch (error) {
        console.error('Error en deleteProduct:', error);
        alert('❌ Error al eliminar el producto: ' + error.message);
    }
}

// ============================================
// CANCELAR EDICIÓN
// ============================================

function cancelEdit() {
    resetForm();
}

// ============================================
// RESETEAR FORMULARIO
// ============================================

function resetForm() {
    productForm.reset();
    productIdInput.value = '';
    formTitle.textContent = '➕ Nuevo Producto';
    submitBtn.textContent = '💾 Guardar Producto';
    cancelBtn.style.display = 'none';
    isEditing = false;
}

// ============================================
// PREVENIR XSS (Cross-Site Scripting)
// ============================================

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// INICIALIZAR EVENTOS
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Verificar nuevamente el token al cargar
    const currentToken = localStorage.getItem('token');
    if (!currentToken) {
        window.location.href = '/';
        return;
    }
    
    // Cargar productos
    loadProducts();
    
    // Configurar event listeners
    productForm.addEventListener('submit', handleSubmit);
    cancelBtn.addEventListener('click', cancelEdit);
    
    // Mostrar mensaje de bienvenida en consola
    console.log('✅ Dashboard cargado correctamente');
    console.log(`👤 Usuario: ${localStorage.getItem('userName')}`);
    console.log(`👑 Rol: ${localStorage.getItem('userRole')}`);
});

// ============================================
// EXPONER FUNCIONES GLOBALES PARA LOS BOTONES
// ============================================

window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.logout = logout;