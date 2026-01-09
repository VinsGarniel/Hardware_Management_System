const productForm = document.getElementById('productForm');
const productId = document.getElementById('productId');
const productName = document.getElementById('productName');
const productCategory = document.getElementById('productCategory');
const productPrice = document.getElementById('productPrice');
const productQuantity = document.getElementById('productQuantity');
const lowStockThreshold = document.getElementById('lowStockThreshold');
const submitBtn = document.getElementById('submitBtn');
const resetBtn = document.getElementById('resetBtn');
const inventoryTableBody = document.getElementById('inventoryTableBody');
const searchInput = document.getElementById('searchInput');
const filterSelect = document.getElementById('filterSelect');
const emptyState = document.getElementById('emptyState');
const statsContainer = document.getElementById('statsContainer');

let products = JSON.parse(localStorage.getItem('inventoryProducts')) || [];
let productID = JSON.parse(localStorage.getItem('productID')) || [];

let editingProductId = null;

function init() {
    loadProducts();
    updateStats();
    
    productForm.addEventListener('submit', handleSubmit);
    resetBtn.addEventListener('click', resetForm);
    searchInput.addEventListener('input', filterProducts);
    filterSelect.addEventListener('change', filterProducts);
    editButton.addEventListener('click', /*to be changed*/ filterProducts);
    
    if (products.length === 0) {
        loadSampleData();
    }
}

function loadProducts(filteredProducts = null) {
    const productsToDisplay = filteredProducts || products;
    
    if (productsToDisplay.length === 0) {
        inventoryTableBody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    inventoryTableBody.innerHTML = '';
    
    productsToDisplay.forEach(product => {
        const row = document.createElement('tr');
        var status = ''

        if (product.quantity >= product.lowStockThreshold){
            status = `<span class="in-stock">In Stock</span>`;
        }
        else if (product.quantity == 0){
            status = `<span class="out-of-stock">Out Of Stock</span>`;
        }
        else{
            status = `<span class="low-stock">Low Stock</span>`;
        }
        
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>₱${product.price.toFixed(2)}</td>
            <td>${product.quantity}</td>
            <td>${status}</td>
            <td>
                <button class="action-btn btn-edit" onclick="editProduct('${product.id}')">
                    <i class="fas fa-edit"></i> Update
                </button>
                <br><br>
                <button class="action-btn btn-delete" onclick="deleteProduct('${product.id}')">
                    <i class="fas fa-trash"></i> Phase Out
                </button>
            </td>
        `;
        
        inventoryTableBody.appendChild(row);
    });
}
function handleSubmit(e) {
    e.preventDefault();
    
    const product = {
        id: editingProductId || generateId(),
        name: productName.value.trim(),
        category: productCategory.value.trim() || 'Uncategorized',
        price: parseFloat(productPrice.value) || 0,
        quantity: parseInt(productQuantity.value) || 0,
        lowStockThreshold: parseInt(lowStockThreshold.value) || 5,
        lastUpdated: new Date().toISOString()
    };
    
    if (!product.name) {
        alert('Product name is required!');
        return;
    }
    
    if (product.price < 0) {
        alert('Price cannot be negative!');
        return;
    }
    
    if (product.quantity < 0) {
        alert('Quantity cannot be negative!');
        return;
    }
    
    if (editingProductId) {
        const index = products.findIndex(p => p.id === editingProductId);
        if (index !== -1) {
            products[index] = product;
            alert('Product updated successfully!');
        }
    } else {
        products.push(product);
        alert('Product added successfully!');
    }
    
    saveToLocalStorage();
    
    resetForm();
    loadProducts();
    updateStats();
    
    searchInput.value = '';
    filterSelect.value = 'all';
}

function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    productId.value = product.id;
    productName.value = product.name;
    productCategory.value = product.category;
    productPrice.value = product.price;
    productQuantity.value = product.quantity;
    lowStockThreshold.value = product.lowStockThreshold;
    
    submitBtn.innerHTML = 'Update Product';
    
    editingProductId = id;
    
    document.querySelector('.left-panel').scrollIntoView({ behavior: 'smooth' });
}

function deleteProduct(id) {
    if (confirm('Are you sure you want to phase out this product?')) {
        products = products.filter(p => p.id !== id);
        saveToLocalStorage();
        loadProducts();
        updateStats();
        
        if (editingProductId === id) {
            resetForm();
        }
        
        alert('Successfully phased out!');
    }
}

function filterProducts() {
    const searchTerm = searchInput.value.toLowerCase();
    const filterValue = filterSelect.value;
    
    let filteredProducts = products;
    
    if (searchTerm) {
        filteredProducts = filteredProducts.filter(product => 
            product.name.toLowerCase().includes(searchTerm) || 
            product.category.toLowerCase().includes(searchTerm)
        );
    }
    
    if (filterValue !== 'all') {
        filteredProducts = filteredProducts.filter(product => 
            product.category.toLowerCase() === filterValue.toLowerCase()
        );
    }
    
    loadProducts(filteredProducts);
}


function updateStats() {
    const totalProducts = products.length;
    const lowStockItems = products.filter(product => product.quantity <= product.lowStockThreshold).length;
    const outOfStockItems = products.filter(product => product.quantity === 0).length;
    
    statsContainer.innerHTML = `
        <div class="stat-card">
            <div class="stat-value">${totalProducts}</div>
            <div class="stat-label">Total Products</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${lowStockItems}</div>
            <div class="stat-label">Low Stock</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${outOfStockItems}</div>
            <div class="stat-label">Out of Stock</div>
        </div>
    `;
}

function resetForm() {
    productForm.reset();
    productId.value = '';
    submitBtn.innerHTML = 'Save Product';
    editingProductId = null;
}

function saveToLocalStorage() {
    localStorage.setItem('inventoryProducts', JSON.stringify(products));
}

function generateId() {
    return Date.now().toString().substr(-6) + Math.floor(Math.random() * 100).toString().padStart(2, '0');
}


document.addEventListener('DOMContentLoaded', init);