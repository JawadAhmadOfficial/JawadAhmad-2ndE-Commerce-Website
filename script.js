// ========== STATE MANAGEMENT ==========
let cart = [];
let wishlist = [];
let filteredProducts = [];
let allProducts = [];

// ========== INITIALIZE APP ==========
document.addEventListener("DOMContentLoaded", function () {
  console.log("App initializing...");

  // Make sure products is available
  if (typeof window.products !== "undefined") {
    allProducts = [...window.products];
    filteredProducts = [...allProducts];
    console.log("Products loaded:", allProducts.length);
  } else {
    console.error("Products not found!");
    // Fallback products
    allProducts = [
      {
        id: 1,
        name: "Sample Product",
        category: "electronics",
        price: 99.99,
        image: "https://via.placeholder.com/400",
        rating: 4.5,
        inStock: 10,
      },
    ];
    filteredProducts = [...allProducts];
  }

  // Load cart and wishlist
  try {
    cart = JSON.parse(localStorage.getItem("cart")) || [];
    wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
  } catch (e) {
    cart = [];
    wishlist = [];
  }

  // Initial display
  displayProducts();
  updateCounts();
  updateCategoryCounts();
  startSlider();

  // Setup all event listeners
  setupEventListeners();

  console.log("App ready!");
});

// ========== SETUP EVENT LISTENERS ==========
function setupEventListeners() {
  // Category radio buttons
  document.querySelectorAll('input[name="category"]').forEach((radio) => {
    radio.addEventListener("change", function () {
      console.log("Category changed:", this.value);
      applyFilters();
    });
  });

  // Price inputs
  const minPrice = document.getElementById("minPrice");
  const maxPrice = document.getElementById("maxPrice");
  const priceSlider = document.getElementById("priceSlider");

  if (minPrice) {
    minPrice.addEventListener("input", function () {
      applyFilters();
    });
  }

  if (maxPrice) {
    maxPrice.addEventListener("input", function () {
      if (priceSlider) priceSlider.value = this.value;
      applyFilters();
    });
  }

  if (priceSlider) {
    priceSlider.addEventListener("input", function () {
      if (maxPrice) maxPrice.value = this.value;
      applyFilters();
    });
  }

  // In stock checkbox
  const inStockOnly = document.getElementById("inStockOnly");
  if (inStockOnly) {
    inStockOnly.addEventListener("change", function () {
      applyFilters();
    });
  }

  // Rating checkboxes
  document
    .querySelectorAll('.rating-option input[type="checkbox"]')
    .forEach((cb) => {
      cb.addEventListener("change", function () {
        applyFilters();
      });
    });

  // Search input
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    let timer;
    searchInput.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(() => {
        applyFilters();
      }, 400);
    });
  }

  // Sort select
  const sortSelect = document.getElementById("sortSelect");
  if (sortSelect) {
    sortSelect.addEventListener("change", function (e) {
      applySort(e.target.value);
    });
  }

  // Category option clicks (for better UX)
  document.querySelectorAll(".category-option").forEach((opt) => {
    opt.addEventListener("click", function () {
      const radio = this.querySelector('input[type="radio"]');
      if (radio) {
        radio.checked = true;
        applyFilters();
      }
    });
  });
}

// ========== APPLY FILTERS ==========
function applyFilters() {
  console.log("Applying filters...");

  // Start with all products
  let filtered = [...allProducts];

  // 1. CATEGORY FILTER
  const selectedCategory = document.querySelector(
    'input[name="category"]:checked',
  );
  if (selectedCategory && selectedCategory.value !== "all") {
    filtered = filtered.filter((p) => p.category === selectedCategory.value);
    console.log("After category filter:", filtered.length);
  }

  // 2. PRICE FILTER
  const minPrice = parseFloat(document.getElementById("minPrice")?.value) || 0;
  const maxPrice =
    parseFloat(document.getElementById("maxPrice")?.value) || 1000;

  filtered = filtered.filter((p) => {
    return p.price >= minPrice && p.price <= maxPrice;
  });
  console.log("After price filter:", filtered.length);

  // 3. STOCK FILTER
  const inStockOnly = document.getElementById("inStockOnly");
  if (inStockOnly && inStockOnly.checked) {
    filtered = filtered.filter((p) => p.inStock > 0);
    console.log("After stock filter:", filtered.length);
  }

  // 4. RATING FILTER
  const selectedRatings = [];
  document
    .querySelectorAll('.rating-option input[type="checkbox"]:checked')
    .forEach((cb) => {
      selectedRatings.push(parseFloat(cb.value));
    });

  if (selectedRatings.length > 0) {
    filtered = filtered.filter((p) => {
      return selectedRatings.some((rating) => p.rating >= rating);
    });
    console.log("After rating filter:", filtered.length);
  }

  // 5. SEARCH FILTER
  const searchTerm =
    document.getElementById("searchInput")?.value?.toLowerCase().trim() || "";
  if (searchTerm !== "") {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(searchTerm) ||
        p.category.toLowerCase().includes(searchTerm),
    );
    console.log("After search filter:", filtered.length);
  }

  // Update global filtered products
  filteredProducts = filtered;

  // Update results count
  const resultsCount = document.getElementById("resultsCount");
  if (resultsCount) {
    resultsCount.textContent = `${filtered.length} products found`;
  }

  // Display filtered products
  displayProducts();
}

// ========== APPLY SORT ==========
function applySort(sortValue) {
  console.log("Applying sort:", sortValue);

  if (!filteredProducts || filteredProducts.length === 0) return;

  // Create a copy to sort
  let sorted = [...filteredProducts];

  switch (sortValue) {
    case "price-low":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-high":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      sorted.sort((a, b) => b.rating - a.rating);
      break;
    default: // "featured"
      // Re-apply filters to get original order
      applyFilters();
      return;
  }

  filteredProducts = sorted;
  displayProducts();
}

// ========== CLEAR FILTERS ==========
function clearFilters() {
  console.log("Clearing all filters...");

  // Reset category to "all"
  const allRadio = document.querySelector(
    'input[name="category"][value="all"]',
  );
  if (allRadio) {
    allRadio.checked = true;
  }

  // Reset price
  const minPrice = document.getElementById("minPrice");
  const maxPrice = document.getElementById("maxPrice");
  const priceSlider = document.getElementById("priceSlider");

  if (minPrice) minPrice.value = 0;
  if (maxPrice) maxPrice.value = 1000;
  if (priceSlider) priceSlider.value = 1000;

  // Reset stock
  const inStockOnly = document.getElementById("inStockOnly");
  if (inStockOnly) inStockOnly.checked = false;

  // Reset ratings
  document
    .querySelectorAll('.rating-option input[type="checkbox"]')
    .forEach((cb) => {
      cb.checked = false;
    });

  // Reset search
  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = "";

  // Apply filters
  applyFilters();
  showToast("All filters cleared!");
}

// ========== FILTER BY CATEGORY ==========
function filterByCategory(category) {
  console.log("Filter by category:", category);

  const radio = document.querySelector(
    `input[name="category"][value="${category}"]`,
  );
  if (radio) {
    radio.checked = true;
    applyFilters();
  }
}

// ========== DISPLAY PRODUCTS ==========
function displayProducts() {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;

  if (!filteredProducts || filteredProducts.length === 0) {
    grid.innerHTML = '<div class="empty-state">No products found</div>';
    return;
  }

  grid.innerHTML = filteredProducts
    .map(
      (product) => `
      <div class="product-card" onclick="quickView(${product.id})">
          ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
          <div class="product-image">
              <img src="${product.image}" alt="${product.name}" loading="lazy">
          </div>
          <div class="product-info">
              <div class="product-category">${product.category}</div>
              <h3 class="product-name">${product.name}</h3>
              <div class="product-rating">${generateStars(product.rating)} (${product.rating})</div>
              <div class="product-price">$${product.price}</div>
              <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id})">
                  ${isInCart(product.id) ? "✓ In Cart" : "Add to Cart"}
              </button>
          </div>
      </div>
    `,
    )
    .join("");
}

// ========== GENERATE STARS ==========
function generateStars(rating) {
  let stars = "";
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) {
      stars += '<i class="fas fa-star"></i>';
    } else if (i === Math.ceil(rating) && rating % 1 !== 0) {
      stars += '<i class="fas fa-star-half-alt"></i>';
    } else {
      stars += '<i class="far fa-star"></i>';
    }
  }
  return stars;
}

// ========== CART FUNCTIONS ==========
function addToCart(id) {
  const product = allProducts.find((p) => p.id === id);
  if (!product) return;

  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCounts();
  saveToStorage();
  displayProducts();
  renderCart();
  showToast("Added to cart");
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  updateCounts();
  saveToStorage();
  renderCart();
  displayProducts();
}

function updateQuantity(id, change) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;

  const newQty = item.quantity + change;
  if (newQty <= 0) {
    removeFromCart(id);
  } else {
    item.quantity = newQty;
    updateCounts();
    saveToStorage();
    renderCart();
  }
}

function renderCart() {
  const container = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = '<div class="empty-state">Cart is empty</div>';
    if (totalEl) totalEl.textContent = "$0.00";
    return;
  }

  let total = 0;
  container.innerHTML = cart
    .map((item) => {
      total += item.price * item.quantity;
      return `
        <div class="cart-item">
            <img src="${item.image}" class="cart-item-image">
            <div>
                <div><strong>${item.name}</strong></div>
                <div>$${item.price} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}</div>
                <div>
                    <button onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <i class="fas fa-trash" onclick="removeFromCart(${item.id})"></i>
        </div>
    `;
    })
    .join("");

  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

// ========== TOGGLE FUNCTIONS ==========
function toggleCart() {
  const cartSidebar = document.getElementById("cartSidebar");
  const overlay = document.getElementById("overlay");

  if (!cartSidebar) return;

  cartSidebar.classList.toggle("open");
  if (overlay) overlay.classList.toggle("active");

  if (cartSidebar.classList.contains("open")) {
    renderCart();
  }
}

function toggleWishlist() {
  const wishlistSidebar = document.getElementById("wishlistSidebar");
  const overlay = document.getElementById("overlay");

  if (!wishlistSidebar) return;

  wishlistSidebar.classList.toggle("open");
  if (overlay) overlay.classList.toggle("active");

  if (wishlistSidebar.classList.contains("open")) {
    renderWishlist();
  }
}

function closeAll() {
  document.getElementById("cartSidebar")?.classList.remove("open");
  document.getElementById("wishlistSidebar")?.classList.remove("open");
  document.querySelector(".mobile-menu")?.classList.remove("open");
  document.getElementById("overlay")?.classList.remove("active");
}

// ========== WISHLIST FUNCTIONS ==========
function toggleWishlist(id) {
  if (id) {
    const index = wishlist.indexOf(id);
    if (index === -1) {
      wishlist.push(id);
      showToast("Added to wishlist");
    } else {
      wishlist.splice(index, 1);
      showToast("Removed from wishlist");
    }
    updateCounts();
    saveToStorage();
    renderWishlist();
    displayProducts();
  }
}

function renderWishlist() {
  const container = document.getElementById("wishlistItems");
  if (!container) return;

  if (wishlist.length === 0) {
    container.innerHTML = '<div class="empty-state">Wishlist is empty</div>';
    return;
  }

  const items = allProducts.filter((p) => wishlist.includes(p.id));
  container.innerHTML = items
    .map(
      (item) => `
      <div class="wishlist-item">
          <img src="${item.image}" class="cart-item-image">
          <div>
              <div><strong>${item.name}</strong></div>
              <div>$${item.price}</div>
          </div>
          <i class="fas fa-shopping-cart" onclick="addToCart(${item.id}); toggleWishlist(${item.id})"></i>
      </div>
    `,
    )
    .join("");
}

// ========== MOBILE MENU ==========
function toggleMobileMenu() {
  let mobileMenu = document.querySelector(".mobile-menu");
  const overlay = document.getElementById("overlay");

  if (!mobileMenu) {
    mobileMenu = document.createElement("div");
    mobileMenu.className = "mobile-menu";
    mobileMenu.innerHTML = `
      <div class="mobile-menu-header">
          <h3>UrbanCart</h3>
          <button class="close-btn" onclick="toggleMobileMenu()">×</button>
      </div>
      <div class="mobile-menu-links">
          <a href="#" class="mobile-link active">Home</a>
          <a href="#" class="mobile-link">Shop</a>
          <a href="#" class="mobile-link">Deals</a>
          <a href="#" class="mobile-link">About</a>
          <a href="#" class="mobile-link">Contact</a>
      </div>
    `;
    document.body.appendChild(mobileMenu);
  }

  mobileMenu.classList.toggle("open");
  if (overlay) overlay.classList.toggle("active");
}

// ========== UTILITY FUNCTIONS ==========
function updateCounts() {
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  document.getElementById("cartCount").textContent = cartCount;
  document.getElementById("cartItemCount").textContent = cartCount;
  document.getElementById("wishlistCount").textContent = wishlist.length;
  document.getElementById("wishlistItemCount").textContent = wishlist.length;
}

function isInCart(id) {
  return cart.some((item) => item.id === id);
}

function saveToStorage() {
  localStorage.setItem("cart", JSON.stringify(cart));
  localStorage.setItem("wishlist", JSON.stringify(wishlist));
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.style.display = "block";
  setTimeout(() => {
    toast.style.display = "none";
  }, 2000);
}

function updateCategoryCounts() {
  if (!allProducts.length) return;

  document.getElementById("allCount").textContent = allProducts.length;
  document.getElementById("electronicsCount").textContent = allProducts.filter(
    (p) => p.category === "electronics",
  ).length;
  document.getElementById("clothingCount").textContent = allProducts.filter(
    (p) => p.category === "clothing",
  ).length;
  document.getElementById("homeCount").textContent = allProducts.filter(
    (p) => p.category === "home",
  ).length;
  document.getElementById("sportsCount").textContent = allProducts.filter(
    (p) => p.category === "sports",
  ).length;
}

// ========== SLIDER FUNCTIONS ==========
function startSlider() {
  let slideIndex = 0;
  setInterval(() => {
    const slides = document.querySelectorAll(".slide");
    const dots = document.querySelectorAll(".dot");
    if (!slides.length) return;

    slides[slideIndex]?.classList.remove("active");
    dots[slideIndex]?.classList.remove("active");

    slideIndex = (slideIndex + 1) % slides.length;

    slides[slideIndex]?.classList.add("active");
    dots[slideIndex]?.classList.add("active");
  }, 5000);
}

function changeSlide(dir) {
  const slides = document.querySelectorAll(".slide");
  const dots = document.querySelectorAll(".dot");
  let current = 0;

  slides.forEach((s, i) => {
    if (s.classList.contains("active")) current = i;
  });

  slides[current]?.classList.remove("active");
  dots[current]?.classList.remove("active");

  current = (current + dir + slides.length) % slides.length;

  slides[current]?.classList.add("active");
  dots[current]?.classList.add("active");
}

function goToSlide(index) {
  const slides = document.querySelectorAll(".slide");
  const dots = document.querySelectorAll(".dot");

  slides.forEach((s) => s.classList.remove("active"));
  dots.forEach((d) => d.classList.remove("active"));

  slides[index]?.classList.add("active");
  dots[index]?.classList.add("active");
}

// ========== OTHER FUNCTIONS ==========
function quickView(id) {
  const p = allProducts.find((p) => p.id === id);
  if (p) alert(`${p.name}\nPrice: $${p.price}\nRating: ${p.rating}⭐`);
}

function checkout() {
  if (cart.length === 0) {
    alert("Cart is empty");
    return;
  }
  alert("Thank you for your purchase!");
  cart = [];
  updateCounts();
  saveToStorage();
  renderCart();
  toggleCart();
}

// ========== MAKE ALL FUNCTIONS GLOBAL ==========
window.applyFilters = applyFilters;
window.clearFilters = clearFilters;
window.filterByCategory = filterByCategory;
window.applySort = applySort;
window.toggleCart = toggleCart;
window.toggleWishlist = toggleWishlist;
window.closeAll = closeAll;
window.toggleMobileMenu = toggleMobileMenu;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.quickView = quickView;
window.checkout = checkout;
window.changeSlide = changeSlide;
window.goToSlide = goToSlide;

console.log("All functions loaded!");
