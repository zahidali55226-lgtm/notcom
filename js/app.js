// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    // 1. Data Initialization
    // Check localStorage first, fallback to data.js window.productData, then empty array
    let products = [];
    const storedProducts = localStorage.getItem('elevateProducts');

    if (storedProducts) {
        try {
            products = JSON.parse(storedProducts);
        } catch (e) {
            console.error("Error parsing stored products", e);
            products = window.productData || [];
        }
    } else {
        products = window.productData || [];
        // Save initial products to local storage
        localStorage.setItem('elevateProducts', JSON.stringify(products));
    }

    let cart = [];

    // DOM Elements
    const productGrid = document.getElementById('product-grid');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const cartIcon = document.getElementById('cart-icon');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCartBtn = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotalPrice = document.getElementById('cart-total-price');

    // Admin Elements
    const adminToggleBtn = document.getElementById('admin-toggle-btn');
    const adminOverlay = document.getElementById('admin-overlay');
    const closeAdminBtn = document.getElementById('close-admin');
    const adminPriceList = document.getElementById('admin-price-list');
    const addProductForm = document.getElementById('add-product-form');
    const resetDataBtn = document.getElementById('reset-data-btn');

    // 2. Render Products
    function renderProducts(itemsToRender) {
        productGrid.innerHTML = '';

        if (itemsToRender.length === 0) {
            productGrid.innerHTML = '<p style="text-align: center; color: var(--text-secondary); grid-column: 1/-1;">No products found.</p>';
            return;
        }

        itemsToRender.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';

            // Format category string (e.g. "t-shirts" -> "T-Shirts")
            const formattedCategory = product.category.charAt(0).toUpperCase() + product.category.slice(1).replace('-', ' ');

            card.innerHTML = `
                <div class="product-image-container">
                    <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://placehold.co/400x500/111116/ffffff?text=Image+Not+Found'">
                </div>
                <div class="product-info">
                    <span class="product-category">${formattedCategory}</span>
                    <h3 class="product-name">${product.name}</h3>
                    <div class="product-bottom">
                        <span class="product-price">$${product.price.toFixed(2)}</span>
                        <button class="add-to-cart-btn" data-id="${product.id}" aria-label="Add to cart">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                    </div>
                </div>
            `;
            productGrid.appendChild(card);
        });

        // Add event listeners to the new "Add to Cart" buttons
        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = parseInt(e.currentTarget.getAttribute('data-id'));
                addToCart(productId);
            });
        });
    }

    // 3. Filtering Logic
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            if (filterValue === 'all') {
                renderProducts(products);
            } else {
                const filteredProducts = products.filter(p => p.category === filterValue);
                renderProducts(filteredProducts);
            }
        });
    });

    // 4. Cart Logic
    function addToCart(productId) {
        const product = products.find(p => p.id === productId);
        if (product) {
            cart.push(product);
            updateCartUI();

            // Visual feedback (optional micro-animation on cart icon)
            cartIcon.style.transform = 'scale(1.2)';
            setTimeout(() => {
                cartIcon.style.transform = 'scale(1)';
            }, 200);
        }
    }

    function removeFromCart(index) {
        cart.splice(index, 1);
        updateCartUI();
    }

    function updateCartUI() {
        // Update count
        cartCount.textContent = cart.length;

        // Render items
        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-message">Your cart is empty.</div>';
        } else {
            cart.forEach((item, index) => {
                total += item.price;
                const cartItemEl = document.createElement('div');
                cartItemEl.className = 'cart-item';
                cartItemEl.innerHTML = `
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://placehold.co/70x70/111116/ffffff?text=Image'">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    </div>
                    <button class="remove-item" data-index="${index}">&times; Remove</button>
                `;
                cartItemsContainer.appendChild(cartItemEl);
            });

            // Add remove listeners
            document.querySelectorAll('.remove-item').forEach(button => {
                button.addEventListener('click', (e) => {
                    const index = parseInt(e.target.getAttribute('data-index'));
                    removeFromCart(index);
                });
            });
        }

        // Update total
        cartTotalPrice.textContent = '$' + total.toFixed(2);
    }

    // Cart Modal Toggles
    cartIcon.addEventListener('click', () => {
        cartOverlay.classList.add('active');
    });

    closeCartBtn.addEventListener('click', () => {
        cartOverlay.classList.remove('active');
    });

    // Close modal when clicking outside
    cartOverlay.addEventListener('click', (e) => {
        if (e.target === cartOverlay) {
            cartOverlay.classList.remove('active');
        }
    });

    // --- Admin Logic ---

    function saveProducts() {
        localStorage.setItem('elevateProducts', JSON.stringify(products));
        // Re-render everything with new data
        renderProducts(products);
        // Reset active filter visually
        filterButtons.forEach(btn => btn.classList.remove('active'));
        document.querySelector('[data-filter="all"]').classList.add('active');
        renderAdminPriceList();
    }

    // Toggle Admin Modal
    adminToggleBtn.addEventListener('click', () => {
        adminOverlay.classList.add('active');
        renderAdminPriceList();
    });

    closeAdminBtn.addEventListener('click', () => {
        adminOverlay.classList.remove('active');
    });

    adminOverlay.addEventListener('click', (e) => {
        if (e.target === adminOverlay) {
            adminOverlay.classList.remove('active');
        }
    });

    // Render Admin Prices
    function renderAdminPriceList() {
        adminPriceList.innerHTML = '';
        products.forEach((product, index) => {
            const item = document.createElement('div');
            item.className = 'admin-price-item';
            item.innerHTML = `
                <div class="admin-price-info">
                    <div class="admin-price-name">${product.name}</div>
                    <div class="admin-price-category">${product.category}</div>
                </div>
                <div class="admin-price-edit">
                    <span style="color:var(--text-secondary)">$</span>
                    <input type="number" class="admin-price-input" value="${product.price}" step="0.5" min="0" data-index="${index}">
                    <button class="save-price-btn" data-index="${index}">Save</button>
                </div>
            `;
            adminPriceList.appendChild(item);
        });

        // Add Listeners for Save Buttons
        document.querySelectorAll('.save-price-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.getAttribute('data-index');
                const input = document.querySelector(`.admin-price-input[data-index="${index}"]`);
                const newPrice = parseFloat(input.value);

                if (!isNaN(newPrice) && newPrice >= 0) {
                    products[index].price = newPrice;
                    saveProducts();

                    // Visual feedback
                    e.target.textContent = 'Saved!';
                    e.target.classList.add('success');
                    setTimeout(() => {
                        e.target.textContent = 'Save';
                        e.target.classList.remove('success');
                    }, 2000);
                }
            });
        });
    }

    // Add New Product via Base64 Image
    addProductForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('new-prod-name').value;
        const price = parseFloat(document.getElementById('new-prod-price').value);
        const category = document.getElementById('new-prod-category').value;
        const imageFile = document.getElementById('new-prod-image').files[0];

        if (!imageFile) return;

        // Convert file to Base64 String to save in LocalStorage
        const reader = new FileReader();
        reader.onload = function (event) {
            const base64Image = event.target.result;

            // Create new product object
            const newProduct = {
                id: Date.now(), // Generate unique ID
                name: name,
                price: price,
                category: category,
                image: base64Image
            };

            // Add to array and save
            products.unshift(newProduct); // Add to beginning of array
            saveProducts();

            // Reset Form and give feedback
            addProductForm.reset();
            const submitBtn = addProductForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = "Product Added!";
            submitBtn.style.background = "#4caf50";

            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.style.background = "var(--text-primary)";
                adminOverlay.classList.remove('active'); // Close modal on success
            }, 1500);
        };

        reader.readAsDataURL(imageFile); // Trigger conversion
    });

    // Reset Data Logic
    resetDataBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to reset all products? Any custom products or price changes will be lost.")) {
            localStorage.removeItem('elevateProducts');
            products = window.productData || [];
            saveProducts();
        }
    });

    // 5. Initial Render
    renderProducts(products);
});
