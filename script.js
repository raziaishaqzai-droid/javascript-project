 // ========== PRODUCTS DATA ==========
    let products = [];
    let editIndex = -1;
    let uploadedImage = "";

    // ========== LOAD SAVED DATA ==========
    try {
        let saved = localStorage.getItem("coffeeData");
        if(saved && saved !== "undefined" && saved !== "null") {
            products = JSON.parse(saved);
        }
    } catch(e) {
        console.log("No saved data");
    }

    // ========== DEFAULT PRODUCTS (ساده و جدید) ==========
    if(products.length === 0) {
        products = [
            { id: 1, name: "Espresso", category: "Espresso Based", price: 3.5, qty: 45, desc: "Strong Italian espresso with rich crema", image: "12.jpg", fav: false },
            { id: 2, name: "Vanilla Latte", category: "Milk Coffee", price: 4.8, qty: 30, desc: "Smooth vanilla flavor with steamed milk", image: "13.jpg", fav: true },
            { id: 3, name: "Ethiopian Coffee", category: "Single Origin", price: 15.99, qty: 18, desc: "Floral and citrus notes, light roast", image: "14.jpg", fav: false }
        ];
        localStorage.setItem("coffeeData", JSON.stringify(products));
    }

    // Helper to get next ID
    function getNextId() {
        return products.length > 0 ? Math.max(...products.map(p => p.id || 0)) + 1 : 1;
    }

    // ========== RENDER PRODUCTS ==========
    function renderProducts() {
        let search = document.getElementById("searchInput").value.toLowerCase();
        let category = document.getElementById("categoryFilter").value;
        let sort = document.getElementById("sortSelect").value;

        let filtered = [...products];

        if(search) {
            filtered = filtered.filter(p => p.name.toLowerCase().includes(search));
        }

        if(category) {
            filtered = filtered.filter(p => p.category === category);
        }

        if(sort === "low") {
            filtered.sort((a,b) => a.price - b.price);
        } else if(sort === "high") {
            filtered.sort((a,b) => b.price - a.price);
        }

        let countSpan = document.getElementById("productCount");
        if(countSpan) countSpan.innerText = " " + filtered.length + " products";

        let categories = [...new Set(products.map(p => p.category).filter(c => c && c !== ""))];
        let catSelect = document.getElementById("categoryFilter");
        if(catSelect) {
            let currentCat = catSelect.value;
            catSelect.innerHTML = '<option value=""> All Categories</option>';
            categories.forEach(c => {
                catSelect.innerHTML += `<option value="${c}">${c}</option>`;
            });
            catSelect.value = currentCat;
        }

        let container = document.getElementById("productsContainer");
        if(!container) return;

        if(filtered.length === 0) {
            container.innerHTML = "<div style='text-align:center; grid-column:1/-1; padding:60px;'>☕ No products found</div>";
            return;
        }

        container.innerHTML = "";
        filtered.forEach((p) => {
            let card = document.createElement("div");
            card.className = "card";
            card.innerHTML = `
                <img src="${p.image || '33.jpg'}" onerror="this.src='33.jpg'">
                <div class="card-body">
                    <h3>${escapeHtml(p.name)}</h3>
                    <div class="price">$${p.price.toFixed(2)}</div>
                    <div class="qty"> Quantity: ${p.qty || 0}</div>
                    <div class="desc">${escapeHtml(p.desc || "No description")}</div>
                    <div class="card-buttons">
                        <button class="edit-btn" onclick="editProduct(${p.id})"> Edit</button>
                        <button class="delete-btn" onclick="deleteProduct(${p.id})"> Delete</button>
                        <button class="fav-btn ${p.fav ? 'active' : ''}" onclick="toggleFav(${p.id})">${p.fav ? '❤️ Favorite' : '♡ Favorite'}</button>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    function escapeHtml(str) {
        if(!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if(m === '&') return '&amp;';
            if(m === '<') return '&lt;';
            if(m === '>') return '&gt;';
            return m;
        });
    }

    // ========== SAVE PRODUCT ==========
    function saveProduct() {
        let name = document.getElementById("prodName").value.trim();
        let category = document.getElementById("prodCategory").value.trim() || "General";
        let price = parseFloat(document.getElementById("prodPrice").value);
        let qty = parseInt(document.getElementById("prodQty").value) || 0;
        let desc = document.getElementById("prodDesc").value.trim();

        if(!name || isNaN(price)) {
            alert(" Name and price are required!");
            return;
        }

        let newProduct = {
            name: name,
            category: category,
            price: price,
            qty: qty,
            desc: desc,
            image: uploadedImage || "30.jpg",
            fav: false
        };

        if(editIndex >= 0) {
            let originalProduct = products.find(p => p.id === editIndex);
            if(originalProduct) {
                newProduct.id = originalProduct.id;
                newProduct.fav = originalProduct.fav;
                let idx = products.findIndex(p => p.id === editIndex);
                if(idx !== -1) products[idx] = newProduct;
            }
            editIndex = -1;
        } else {
            newProduct.id = getNextId();
            products.push(newProduct);
        }

        localStorage.setItem("coffeeData", JSON.stringify(products));
        closeModal();
        renderProducts();
        alert(" Product saved successfully!");
    }

    // ========== DELETE PRODUCT ==========
    function deleteProduct(id) {
        if(confirm(" Delete this product?")) {
            products = products.filter(p => p.id !== id);
            localStorage.setItem("coffeeData", JSON.stringify(products));
            renderProducts();
        }
    }

    // ========== EDIT PRODUCT ==========
    function editProduct(id) {
        let p = products.find(prod => prod.id === id);
        if(!p) return;
        
        editIndex = id;
        document.getElementById("modalTitle").innerText = " Edit Product";
        document.getElementById("prodName").value = p.name;
        document.getElementById("prodCategory").value = p.category || "";
        document.getElementById("prodPrice").value = p.price;
        document.getElementById("prodQty").value = p.qty || "";
        document.getElementById("prodDesc").value = p.desc || "";
        uploadedImage = p.image || "";
        document.getElementById("modal").classList.add("show");
    }

    // ========== TOGGLE FAVORITE ==========
    function toggleFav(id) {
        let product = products.find(p => p.id === id);
        if(product) {
            product.fav = !product.fav;
            localStorage.setItem("coffeeData", JSON.stringify(products));
            renderProducts();
        }
    }

    // ========== OPEN MODAL ==========
    function openAddModal() {
        editIndex = -1;
        document.getElementById("modalTitle").innerText = " Add New Product";
        document.getElementById("prodName").value = "";
        document.getElementById("prodCategory").value = "";
        document.getElementById("prodPrice").value = "";
        document.getElementById("prodQty").value = "";
        document.getElementById("prodDesc").value = "";
        uploadedImage = "";
        document.getElementById("modal").classList.add("show");
    }

    // ========== CLOSE MODAL ==========
    function closeModal() {
        document.getElementById("modal").classList.remove("show");
    }

    // ========== LOAD SAMPLE PRODUCTS (جدید و ساده) ==========
    function loadSampleProducts() {
        let samples = [
            { id: getNextId(), name: "Mocha", category: "Milk Coffee", price: 5.5, qty: 25, desc: "Rich chocolate mocha with whipped cream", image: "25.jpg", fav: false },
            { id: getNextId() + 1, name: "Iced Americano", category: "Cold Brew", price: 4.2, qty: 40, desc: "Refreshing iced coffee with lemon twist", image: "26.jpg", fav: false },
            { id: getNextId() + 2, name: "Sumatra Coffee", category: "Single Origin", price: 14.99, qty: 22, desc: "Earthy and full-bodied, dark roast", image: "33.jpg", fav: true }
        ];
        products.push(...samples);
        localStorage.setItem("coffeeData", JSON.stringify(products));
        renderProducts();
        alert(" Sample products added successfully!");
    }

    // ========== DARK MODE ==========
    function toggleDarkMode() {
        document.body.classList.toggle("dark-mode");
    }

    // ========== SLIDER FUNCTIONS ==========
    let currentIndex = 2;
    const allSlides = document.querySelectorAll('.slide');

    function updateCarousel() {
        allSlides.forEach((slide, i) => {
            slide.classList.remove('active');
            if (i === currentIndex) {
                slide.classList.add('active');
            }
        });
    }

    function nextSlide() {
        currentIndex = (currentIndex + 1) % allSlides.length;
        updateCarousel();
    }

    function prevSlide() {
        currentIndex = (currentIndex - 1 + allSlides.length) % allSlides.length;
        updateCarousel();
    }

    setInterval(() => {
        nextSlide();
    }, 3000);

    updateCarousel();

    // ========== IMAGE UPLOAD ==========
    let imageInput = document.getElementById("prodImage");
    if(imageInput) {
        imageInput.addEventListener("change", function(e) {
            if(e.target.files && e.target.files[0]) {
                let reader = new FileReader();
                reader.onload = function(ev) {
                    uploadedImage = ev.target.result;
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
    }

    // ========== CLICK OUTSIDE MODAL TO CLOSE ==========
    let modal = document.getElementById("modal");
    if(modal) {
        modal.addEventListener("click", function(e) {
            if(e.target === this) {
                closeModal();
            }
        });
    }

    // ========== INITIAL RENDER ==========
    renderProducts();