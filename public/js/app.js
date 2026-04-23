const API_URL = 'http://localhost:3000/api';

// Elementos del DOM
const productForm = document.getElementById('productForm');
const productsList = document.getElementById('productsList');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const productIdInput = document.getElementById('productId');

// Estado de edición
let isEditing = false;

// Cargar productos al iniciar
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    productForm.addEventListener('submit', handleSubmit);
    cancelBtn.addEventListener('click', cancelEdit);
});

// Cargar todos los productos
async function loadProducts() {
    try {
        productsList.innerHTML = '<div class="loading">Cargando productos...</div>';
        
        const response = await fetch(`${API_URL}/productos`);
        const products = await response.json();
        
        if (!response.ok) throw new Error('Error al cargar productos');
        
        displayProducts(products);
    } catch (error) {
        productsList.innerHTML = `<div class="error">Error: ${error.message}</div>`;
        console.error('Error:', error);
    }
}

// Mostrar productos en grid
function displayProducts(products) {
    if (products.length === 0) {
        productsList.innerHTML = '<div class="error">No hay productos registrados</div>';
        return;
    }
    
    productsList.innerHTML = products.map(product => `
        <div class="product-card">
            ${product.imagen ? `<img src="${product.imagen}" alt="${product.nombre}">` : '<div style="height:200px; background:#f0f0f0; display:flex; align-items:center; justify-content:center;">📷 Sin imagen</div>'}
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

// Guardar (crear o actualizar)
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
            // Actualizar producto
            const id = productIdInput.value;
            response = await fetch(`${API_URL}/productos/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
            
            if (response.ok) {
                alert('Producto actualizado exitosamente');
            }
        } else {
            // Crear producto
            response = await fetch(`${API_URL}/productos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
            
            if (response.ok) {
                alert('Producto creado exitosamente');
            }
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

// Editar producto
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
        
        // Scroll al formulario
        document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar el producto para editar');
    }
}

// Eliminar producto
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
            console.error('Error:', error);
            alert('Error al eliminar el producto');
        }
    }
}

// Cancelar edición
function cancelEdit() {
    resetForm();
}

// Resetear formulario
function resetForm() {
    productForm.reset();
    productIdInput.value = '';
    formTitle.textContent = '➕ Nuevo Producto';
    submitBtn.textContent = 'Guardar Producto';
    cancelBtn.style.display = 'none';
    isEditing = false;
}

// Prevenir XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}