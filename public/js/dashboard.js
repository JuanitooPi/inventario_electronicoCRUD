// Verificar autenticación
if (sessionStorage.getItem('isLoggedIn') !== 'true') {
    window.location.href = 'login.html';
}

// Mostrar información del usuario
document.getElementById('userName').textContent = sessionStorage.getItem('userName');
document.getElementById('userRole').textContent = sessionStorage.getItem('userRole');

const API_URL = 'http://localhost:3000/api';

// Elementos del DOM
const productForm = document.getElementById('productForm');
const productsList = document.getElementById('productsList');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const productIdInput = document.getElementById('productId');

let isEditing = false;

// Función de logout
function logout() {
    sessionStorage.clear();
    window.location.href = 'login.html';
}

// Cargar productos
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    productForm.addEventListener('submit', handleSubmit);
    cancelBtn.addEventListener('click', cancelEdit);
});

// El resto de las funciones (loadProducts, displayProducts, etc.) 
// son las mismas que ya tenías en tu app.js original
async function loadProducts() {
    try {
        productsList.innerHTML = '<div class="loading">Cargando productos...</div>';
        const response = await fetch(`${API_URL}/productos`);
        const products = await response.json();
        if (!response.ok) throw new Error('Error al cargar productos');
        displayProducts(products);
    } catch (error) {
        productsList.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    }
}

function displayProducts(products) {
    if (products.length === 0) {
        productsList.innerHTML = '<div class="error">No hay productos registrados</div>';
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
            <div class="price">$${parseFloat(product.precio).toFixed(2)}</div>
            <div class="stock ${product.stock < 5 ? 'low' : ''}">📦 Stock: ${product.stock} unidades</div>
            <div class="product-actions">
                <button class="btn-edit" onclick="editProduct(${product.id})">✏️ Editar</button>
                <button class="btn-delete" onclick="deleteProduct(${product.id})">🗑️ Eliminar</button>
            </div>
        </div>
    `).join('');
}

async function handleSubmit(e) {
    e.preventDefault();
    
    const productData = {
        nombre: document.getElementById('nombre').value,
        precio: parseFloat(document.getElementById('precio').value),
        stock: parseInt(document.getElementById('stock').value),
        imagen: document.getElementById('imagen').value
    };
    
    try {
        let response;
        
        if (isEditing) {
            const id = productIdInput.value;
            response = await fetch(`${API_URL}/productos/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
            if (response.ok) alert('Producto actualizado exitosamente');
        } else {
            response = await fetch(`${API_URL}/productos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
            if (response.ok) alert('Producto creado exitosamente');
        }
        
        if (response.ok) {
            resetForm();
            loadProducts();
        } else {
            const error = await response.json();
            alert('Error: ' + error.error);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar el producto');
    }
}

async function editProduct(id) {
    try {
        const response = await fetch(`${API_URL}/productos/${id}`);
        const product = await response.json();
        
        productIdInput.value = product.id;
        document.getElementById('nombre').value = product.nombre;
        document.getElementById('precio').value = product.precio;
        document.getElementById('stock').value = product.stock;
        document.getElementById('imagen').value = product.imagen || '';
        
        formTitle.textContent = '✏️ Editar Producto';
        submitBtn.textContent = 'Actualizar Producto';
        cancelBtn.style.display = 'inline-block';
        isEditing = true;
        
        document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        alert('Error al cargar el producto para editar');
    }
}

async function deleteProduct(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este producto?')) {
        try {
            const response = await fetch(`${API_URL}/productos/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                alert('Producto eliminado exitosamente');
                loadProducts();
            } else {
                const error = await response.json();
                alert('Error: ' + error.error);
            }
        } catch (error) {
            alert('Error al eliminar el producto');
        }
    }
}

function cancelEdit() {
    resetForm();
}

function resetForm() {
    productForm.reset();
    productIdInput.value = '';
    formTitle.textContent = '➕ Nuevo Producto';
    submitBtn.textContent = 'Guardar Producto';
    cancelBtn.style.display = 'none';
    isEditing = false;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}