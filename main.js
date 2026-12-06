
/* =========================================
   PLANIT STORE
   Shared product, cart, checkout and AI logic
========================================= */

const PRODUCTS = [
  {
    id: "sample",
    name: "Free Sample Planner",
    category: "Other",
    price: 0,
    badge: "FREE DOWNLOAD",
    image: "images/sample-planner-cover.png",
    pdf: "images/sample-planner.pdf",
    description: "Try the PlanIt planning style with our free sample. A little preview to help you organise your day.",
    features: [
      "Sample PlanIt planning pages",
      "Instant PDF download",
      "A simple way to try before buying"
    ]
  },
  {
    id: "daily",
    name: "2027 Daily Planner",
    category: "Daily",
    price: 3.50,
    badge: "BESTSELLER",
    image: "images/daily-planner-cover.png",
    pdf: "images/daily-planner.pdf",
    description: "Make space for what matters, one day at a time. Plan your schedule, priorities and notes in one clean layout.",
    features: [
      "Daily schedule and time blocking",
      "Top priorities and to-do list",
      "Notes and daily reflection"
    ]
  },
  {
    id: "student",
    name: "Student Planner",
    category: "Student",
    price: 4.50,
    badge: "STUDENT FAVOURITE",
    image: "images/student-planner-cover.png",
    pdf: "images/student-planner.pdf",
    description: "Keep your classes, assignments, study sessions and deadlines organised without making planning feel like another assignment.",
    features: [
      "Class and weekly timetable",
      "Assignment and exam tracker",
      "Study sessions and notes"
    ]
  },
  {
    id: "weekly",
    name: "Weekly Planner",
    category: "Weekly",
    price: 3.00,
    badge: "SIMPLE & PRACTICAL",
    image: "images/weekly-planner-cover.png",
    pdf: "images/weekly-planner.pdf",
    description: "Get a clear view of your week, set a focus and keep your tasks in one easy-to-follow place.",
    features: [
      "Weekly overview",
      "Tasks and appointments",
      "Weekly focus and notes"
    ]
  },
  {
    id: "budget",
    name: "Budget Planner",
    category: "Budget",
    price: 4.00,
    badge: "MONEY MATTERS",
    image: "images/budget-planner-cover.png",
    pdf: "images/budget-planner.pdf",
    description: "Give your money a plan. Track spending, set savings goals and understand where your budget goes.",
    features: [
      "Monthly budget overview",
      "Income and expense tracker",
      "Savings goals"
    ]
  },
  {
    id: "wellness",
    name: "Wellness Planner",
    category: "Wellness",
    price: 3.50,
    badge: "GENTLE ROUTINES",
    image: "images/wellness-planner-cover.png",
    pdf: "images/wellness-planner.pdf",
    description: "Build small, supportive routines with space to check in on your habits, mood and self-care.",
    features: [
      "Habit tracker",
      "Wellness check-in",
      "Self-care planning"
    ]
  },
  {
    id: "thesis",
    name: "Thesis Planner",
    category: "Student",
    price: 5.00,
    badge: "ACADEMIC FOCUS",
    image: "images/thesis-planner-cover.png",
    pdf: "images/thesis-planner.pdf",
    description: "Turn a big research project into manageable steps, from research and chapter planning to writing milestones.",
    features: [
      "Research and chapter tracker",
      "Writing schedule and milestones",
      "Meeting and reference notes"
    ]
  },
  {
    id: "meal",
    name: "Meal Planner",
    category: "Daily",
    price: 2.50,
    badge: "LOW-COST FAVOURITE",
    image: "images/meal-planner-cover.png",
    pdf: "images/meal-planner.pdf",
    description: "Make meal decisions easier with a simple weekly menu and a practical grocery list.",
    features: [
      "Weekly meal plan",
      "Grocery shopping list",
      "Meal notes"
    ]
  },
  {
    id: "lifeos",
    name: "Life OS Bundle",
    category: "Other",
    price: 5.00,
    badge: "BEST VALUE",
    image: "images/life-os-cover.png",
    pdf: "images/life-os-bundle.pdf",
    description: "Bring your everyday planning into one organised system with the PlanIt Life OS bundle.",
    features: [
      "Life overview and goals",
      "Habit and routine planning",
      "All-in-one organisation pages"
    ]
  }
];

/* =========================================
   SETTINGS AND SHARED STATE
========================================= */

const CART_STORAGE_KEY = "planit_cart_v1";
const ORDER_STORAGE_KEY = "planit_last_order";
const SST_RATE = 0.06;

let selectedCategory = "All";
let selectedProductId = "daily";
let lastOrder = null;

const getProduct = (id) => PRODUCTS.find(product => product.id === id);

const formatMoney = (amount) => {
  return "RM" + Number(amount).toFixed(2);
};

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  updateCartCount();
}

function getCartItems() {
  return getCart()
    .map(item => ({
      ...item,
      product: getProduct(item.id)
    }))
    .filter(item => item.product && item.quantity > 0);
}

function calculateTotals() {
  const subtotal = getCartItems().reduce((sum, item) => {
    return sum + item.product.price * item.quantity;
  }, 0);

  const sst = subtotal * SST_RATE;
  const total = subtotal + sst;

  return {
    subtotal,
    sst,
    total
  };
}

/* =========================================
   PAGE NAVIGATION
========================================= */

function showPage(pageName) {
  const target = document.getElementById(pageName);

  if (!target) return;

  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  target.classList.add("active");

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.page === pageName
    );
  });

  document.getElementById("navLinks").classList.remove("open");

  if (pageName === "cart") {
    renderCart();
  }

  if (pageName === "checkout") {
    renderCheckout();
  }

  if (pageName === "confirmation") {
    renderConfirmation();
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  history.replaceState(null, "", "#" + pageName);
}

/* =========================================
   TOAST MESSAGE
========================================= */

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.planItToastTimer);

  window.planItToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2300);
}

/* =========================================
   NAVIGATION EVENT LISTENERS
========================================= */

document.addEventListener("click", (event) => {
  const pageButton = event.target.closest("[data-page]");

  if (pageButton) {
    showPage(pageButton.dataset.page);
    return;
  }

  const productButton = event.target.closest("[data-product]");

  if (productButton) {
    showProduct(productButton.dataset.product);
    return;
  }

  const addButton = event.target.closest("[data-add]");

  if (addButton) {
    addToCart(addButton.dataset.add);
    return;
  }

  const quantityButton = event.target.closest("[data-quantity]");

  if (quantityButton) {
    changeQuantity(
      quantityButton.dataset.id,
      Number(quantityButton.dataset.quantity)
    );
    return;
  }

  const removeButton = event.target.closest("[data-remove]");

  if (removeButton) {
    removeFromCart(removeButton.dataset.remove);
    return;
  }

  const filterButton = event.target.closest("[data-category]");

  if (filterButton) {
    selectedCategory = filterButton.dataset.category;
    renderExplore();
    return;
  }

  const aiProductButton = event.target.closest("[data-ai-product]");

  if (aiProductButton) {
    toggleAI(false);
    showProduct(aiProductButton.dataset.aiProduct);
  }
});

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});

/* =========================================
   PRODUCT CARD GENERATOR
========================================= */

function createProductCard(product) {
  const priceLabel = product.price === 0
    ? "FREE"
    : formatMoney(product.price);

  return `
    <article class="product-card">

      <div class="product-image">
        <img
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
          onerror="this.style.visibility='hidden'"
        >
        <span class="product-badge">${product.badge}</span>
      </div>

      <div class="product-body">
        <div class="product-meta">
          <span>${product.category}</span>
          <span>Digital PDF</span>
        </div>

        <h3>${product.name}</h3>

        <p>${product.description}</p>
      </div>

      <div class="product-footer">
        <span class="product-price">${priceLabel}</span>

        <button
          class="btn btn-small btn-outline"
          data-product="${product.id}"
        >
          View Product
        </button>
      </div>

    </article>
  `;
}

/* =========================================
   HOMEPAGE FEATURED PRODUCTS
========================================= */

function renderFeaturedProducts() {
  const container = document.getElementById("featuredProducts");

  const featuredIds = ["daily", "weekly", "student"];

  const featuredProducts = PRODUCTS.filter(product =>
    featuredIds.includes(product.id)
  );

  container.innerHTML = featuredProducts
    .map(createProductCard)
    .join("");
}

/* =========================================
   EXPLORE SEARCH AND FILTER
========================================= */

function renderExplore() {
  const container = document.getElementById("allProducts");

  const searchValue = document
    .getElementById("searchInput")
    .value
    .trim()
    .toLowerCase();

  const filteredProducts = PRODUCTS.filter(product => {
    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    const searchableText = [
      product.name,
      product.category,
      product.description,
      product.badge
    ].join(" ").toLowerCase();

    const matchesSearch = searchableText.includes(searchValue);

    return matchesCategory && matchesSearch;
  });

  document.getElementById("resultCount").textContent =
    `Showing ${filteredProducts.length} ${
      filteredProducts.length === 1 ? "planner" : "planners"
    }`;

  if (filteredProducts.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div style="font-size:30px">⌕</div>
        <h3>No planners found</h3>
        <p>Try another search or choose a different category.</p>
      </div>
    `;
  } else {
    container.innerHTML = filteredProducts
      .map(createProductCard)
      .join("");
  }

  document.querySelectorAll(".filter-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === selectedCategory
    );
  });
}

document.getElementById("searchInput").addEventListener("input", renderExplore);

/* =========================================
   PRODUCT DETAIL
========================================= */

function showProduct(productId) {
  const product = getProduct(productId);

  if (!product) return;

  selectedProductId = productId;

  document.getElementById("detailCategory").textContent =
    product.category;

  document.getElementById("detailName").textContent =
    product.name;

  document.getElementById("detailPrice").textContent =
    product.price === 0 ? "FREE" : formatMoney(product.price);

  document.getElementById("detailDescription").textContent =
    product.description;

  const image = document.getElementById("detailImage");

  image.src = product.image;
  image.alt = product.name;
  image.style.visibility = "visible";

  image.onerror = () => {
    image.style.visibility = "hidden";
  };

  document.getElementById("detailFeatures").innerHTML =
    product.features.map(feature => `<li>${feature}</li>`).join("");

  // Show the sample PDF download directly for the free sample.
  let sampleDownload = document.getElementById("sampleDownload");

  if (sampleDownload) {
    sampleDownload.remove();
  }

  if (product.id === "sample") {
    sampleDownload = document.createElement("a");
    sampleDownload.id = "sampleDownload";
    sampleDownload.className = "btn btn-outline";
    sampleDownload.href = product.pdf;
    sampleDownload.download = "";
    sampleDownload.textContent = "Download Free Sample PDF";

    document.querySelector(".detail-actions").prepend(sampleDownload);
  }

  document.getElementById("detailAddButton").textContent =
    product.price === 0 ? "Add Free Sample" : "Add to Cart";

  showPage("product");
}

document.getElementById("detailAddButton").addEventListener("click", () => {
  addToCart(selectedProductId);
});

document.getElementById("detailBuyButton").addEventListener("click", () => {
  addToCart(selectedProductId);
  showPage("cart");
});

/* =========================================
   CART FUNCTIONS
========================================= */

function updateCartCount() {
  const totalItems = getCartItems().reduce((sum, item) => {
    return sum + item.quantity;
  }, 0);

  document.getElementById("cartCount").textContent = totalItems;
}

function addToCart(productId) {
  const product = getProduct(productId);

  if (!product) return;

  const cart = getCart();
  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: productId,
      quantity: 1
    });
  }

  saveCart(cart);

  showToast(
    product.price === 0
      ? "Free sample added to your cart!"
      : `${product.name} added to your cart!`
  );
}

function changeQuantity(productId, amount) {
  const cart = getCart();

  const item = cart.find(row => row.id === productId);

  if (!item) return;

  item.quantity += amount;

  const updatedCart = cart.filter(row => row.quantity > 0);

  saveCart(updatedCart);

  renderCart();
  renderCheckout();
}

function removeFromCart(productId) {
  const updatedCart = getCart().filter(item => item.id !== productId);

  saveCart(updatedCart);

  renderCart();
  renderCheckout();

  showToast("Item removed from your cart.");
}

/* =========================================
   CART SUMMARY
========================================= */

function createSummaryHTML() {
  const totals = calculateTotals();

  return `
    <div class="summary-line">
      <span>Subtotal</span>
      <strong>${formatMoney(totals.subtotal)}</strong>
    </div>

    <div class="summary-line">
      <span>SST (6%)</span>
      <strong>${formatMoney(totals.sst)}</strong>
    </div>

    <div class="summary-line total">
      <span>Total</span>
      <strong>${formatMoney(totals.total)}</strong>
    </div>
  `;
}

/* =========================================
   RENDER CART PAGE
========================================= */

function renderCart() {
  const container = document.getElementById("cartContent");
  const items = getCartItems();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <div class="big-icon">♡</div>
        <h2>Your cart is waiting for a plan</h2>
        <p style="color:var(--muted);font-size:12px">
          Explore our digital planners and add your favourites here.
        </p>
        <button class="btn btn-primary" data-page="explore">
          Explore Planners
        </button>
      </div>
    `;

    return;
  }

  const itemHTML = items.map(({ product, quantity }) => `
    <article class="cart-row">

      <img
        src="${product.image}"
        alt="${product.name}"
        onerror="this.style.visibility='hidden'"
      >

      <div>
        <h3>${product.name}</h3>

        <p>
          ${product.price === 0
            ? "Free digital PDF"
            : formatMoney(product.price) + " · Digital PDF"}
        </p>

        <div class="quantity-control">
          <button
            data-id="${product.id}"
            data-quantity="-1"
            aria-label="Decrease quantity"
          >−</button>

          <strong>${quantity}</strong>

          <button
            data-id="${product.id}"
            data-quantity="1"
            aria-label="Increase quantity"
          >+</button>
        </div>
      </div>

      <div style="text-align:right">
        <strong>${formatMoney(product.price * quantity)}</strong>
        <br>
        <button
          class="remove-button"
          data-remove="${product.id}"
        >
          Remove
        </button>
      </div>

    </article>
  `).join("");

  container.innerHTML = `
    <div class="cart-layout">

      <div class="cart-items">
        ${itemHTML}
      </div>

      <aside class="summary-card">
        <h2>Order Summary</h2>

        ${createSummaryHTML()}

        <p class="summary-note">
          SST is calculated at 6%. Your digital planners
          will be available as PDF downloads.
        </p>

        <button
          class="btn btn-primary btn-full"
          data-page="checkout"
        >
          Proceed to Checkout →
        </button>

        <button
          class="btn btn-outline btn-full"
          style="margin-top:9px"
          data-page="explore"
        >
          Continue Shopping
        </button>
      </aside>

    </div>
  `;
}

/* =========================================
   CHECKOUT PAGE
========================================= */

function renderCheckout() {
  const container = document.getElementById("checkoutContent");
  const items = getCartItems();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <h2>Your cart is empty</h2>
        <p style="color:var(--muted)">
          Add a planner before proceeding to checkout.
        </p>
        <button class="btn btn-primary" data-page="explore">
          Explore Planners
        </button>
      </div>
    `;

    return;
  }

  const orderItems = items.map(({ product, quantity }) => `
    <div class="summary-line">
      <span>${product.name} × ${quantity}</span>
      <strong>${formatMoney(product.price * quantity)}</strong>
    </div>
  `).join("");

  container.innerHTML = `
    <div class="checkout-layout">

      <form class="form-card" id="checkoutForm">

        <h2>Customer Information</h2>

        <div class="form-field">
          <label for="customerName">Full Name</label>
          <input
            type="text"
            id="customerName"
            name="customerName"
            placeholder="Enter your full name"
            autocomplete="name"
            required
          >
        </div>

        <div class="form-field">
          <label for="customerEmail">Email Address</label>
          <input
            type="email"
            id="customerEmail"
            name="customerEmail"
            placeholder="you@example.com"
            autocomplete="email"
            required
          >
        </div>

        <div class="form-field">
          <label for="paymentMethod">Payment Method</label>
          <select id="paymentMethod" name="paymentMethod" required>
            <option value="">Select a payment method</option>
            <option value="Online Banking (Demo)">Online Banking</option>
            <option value="Debit / Credit Card (Demo)">Debit / Credit Card</option>
            <option value="E-Wallet (Demo)">E-Wallet</option>
          </select>
        </div>

        <div class="secure-note">
          🔒 Demonstration checkout only. No real payment
          information is collected or processed.
        </div>

        <button type="submit" class="btn btn-primary btn-full">
          Confirm Order
        </button>

      </form>

      <aside class="summary-card">
        <h2>Your Order</h2>

        ${orderItems}

        <div style="border-top:1px solid var(--line);margin-top:8px;padding-top:7px">
          ${createSummaryHTML()}
        </div>

        <p class="summary-note">
          SST is calculated at 6%.
        </p>
      </aside>

    </div>
  `;

  document
    .getElementById("checkoutForm")
    .addEventListener("submit", confirmOrder);
}

/* =========================================
   CONFIRM ORDER
========================================= */

function confirmOrder(event) {
  event.preventDefault();

  const items = getCartItems();

  if (items.length === 0) {
    showToast("Your cart is empty.");
    showPage("explore");
    return;
  }

  const formData = new FormData(event.target);
  const totals = calculateTotals();

  const order = {
    number: "PLANIT-" + Date.now().toString().slice(-8),
    name: formData.get("customerName"),
    email: formData.get("customerEmail"),
    payment: formData.get("paymentMethod"),
    date: new Date().toLocaleString(),

    items: items.map(({ product, quantity }) => ({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
      pdf: product.pdf
    })),

    subtotal: totals.subtotal,
    sst: totals.sst,
    total: totals.total
  };

  lastOrder = order;

  sessionStorage.setItem(
    ORDER_STORAGE_KEY,
    JSON.stringify(order)
  );

  saveCart([]);

  showPage("confirmation");
}

/* =========================================
   ORDER CONFIRMATION
========================================= */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderConfirmation() {
  const container = document.getElementById("confirmationContent");

  if (!lastOrder) {
    try {
      lastOrder = JSON.parse(
        sessionStorage.getItem(ORDER_STORAGE_KEY)
      );
    } catch (error) {
      lastOrder = null;
    }
  }

  if (!lastOrder) {
    container.innerHTML = `
      <div class="confirmation-card">
        <div class="success-icon">✓</div>
        <h1>No recent order found</h1>
        <p style="color:var(--muted)">
          Complete checkout to see your confirmation here.
        </p>
        <button class="btn btn-primary" data-page="explore">
          Browse Planners
        </button>
      </div>
    `;

    return;
  }

  const downloads = lastOrder.items.map(item => `
    <div class="download-row">
      <div>
        <strong>${escapeHTML(item.name)}</strong>
        <br>
        <span style="color:var(--muted)">Digital PDF Planner</span>
      </div>

      <a
        class="btn btn-primary btn-small"
        href="${item.pdf}"
        download
      >
        Download PDF ↓
      </a>
    </div>
  `).join("");

  container.innerHTML = `
    <div class="confirmation-card">

      <div class="success-icon">✓</div>

      <span class="eyebrow">Order received</span>

      <h1>Thank You, ${escapeHTML(lastOrder.name)}!</h1>

      <p style="color:var(--muted);font-size:13px">
        Your PlanIt demo order is confirmed.
        Your digital PDF downloads are ready below.
      </p>

      <div class="order-info">
        <div><strong>Order number:</strong> ${escapeHTML(lastOrder.number)}</div>
        <div><strong>Email:</strong> ${escapeHTML(lastOrder.email)}</div>
        <div><strong>Date:</strong> ${escapeHTML(lastOrder.date)}</div>
        <div><strong>Payment:</strong> ${escapeHTML(lastOrder.payment)}</div>

        <hr style="border:0;border-top:1px solid var(--line);margin:12px 0">

        <div>Subtotal: ${formatMoney(lastOrder.subtotal)}</div>
        <div>SST (6%): ${formatMoney(lastOrder.sst)}</div>

        <div style="margin-top:6px;color:var(--ink);font-weight:700">
          Total: ${formatMoney(lastOrder.total)}
        </div>
      </div>

      <h3 style="text-align:left;font-size:13px">
        Your Digital Downloads
      </h3>

      ${downloads}

      <p class="small-note" style="margin:17px 0">
        Please download and save your PDF files.
        This is a front-end demonstration, not a real payment receipt.
      </p>

      <button class="btn btn-outline" data-page="explore">
        Continue Exploring
      </button>

    </div>
  `;
}

/* =========================================
   CONTACT FORM DEMONSTRATION
========================================= */

document.getElementById("contactForm").addEventListener("submit", event => {
  event.preventDefault();

  document.getElementById("contactFeedback").textContent =
    "Thank you for your message! This demo form does not send messages to a real inbox.";

  event.target.reset();
});

/* =========================================
   AI CUSTOMER ASSISTANT
   Local JavaScript recommendation engine
========================================= */

const AI_RECOMMENDATIONS = {
  university: {
    message: "For university life, I recommend the Student Planner. It helps organise classes, assignments and exams. If you're working on a research project, the Thesis Planner is another useful option.",
    products: ["student", "thesis"]
  },

  budget: {
    message: "Looking for affordable planners? The Meal Planner is RM2.50 and the Weekly Planner is RM3.00. If you want to track your spending, the Budget Planner is RM4.00.",
    products: ["meal", "weekly", "budget"]
  },

  daily: {
    message: "The 2027 Daily Planner is a great choice for organising your schedule, daily priorities and to-do lists.",
    products: ["daily"]
  },

  weekly: {
    message: "The Weekly Planner helps you see your whole week at a glance. You can organise tasks, appointments and your weekly focus.",
    products: ["weekly"]
  },

  wellness: {
    message: "The Wellness Planner is designed for gentle routines, habit tracking and self-care check-ins.",
    products: ["wellness"]
  },

  meal: {
    message: "The Meal Planner is a simple and affordable way to plan weekly meals and prepare grocery lists. It's only RM2.50!",
    products: ["meal"]
  },

  free: {
    message: "Yes! We have a Free Sample Planner. It costs RM0.00 and you can download its PDF directly from the product details.",
    products: ["sample"]
  },

  bundle: {
    message: "The Life OS Bundle is our all-in-one planning option. It is priced at RM5.00.",
    products: ["lifeos"]
  },

  all: {
    message: "Here are the planners available at PlanIt. We have options for daily planning, university, budgeting, wellness and more. Prices range from free to RM5.00.",
    products: PRODUCTS.map(product => product.id)
  }
};

function getAIRecommendation(userText) {
  const text = userText.toLowerCase();

  if (/university|student|college|campus|assignment|exam|study|thesis|research/.test(text)) {
    return AI_RECOMMENDATIONS.university;
  }

  if (/budget|money|saving|expense|cheap|affordable|price|cost|under rm|low cost/.test(text)) {
    return AI_RECOMMENDATIONS.budget;
  }

  if (/wellness|habit|self care|self-care|mood|health routine/.test(text)) {
    return AI_RECOMMENDATIONS.wellness;
  }

  if (/meal|food|grocery|cook/.test(text)) {
    return AI_RECOMMENDATIONS.meal;
  }

  if (/free|sample|try before/.test(text)) {
    return AI_RECOMMENDATIONS.free;
  }

  if (/bundle|life os|all in one/.test(text)) {
    return AI_RECOMMENDATIONS.bundle;
  }

  if (/weekly|week|schedule my week/.test(text)) {
    return AI_RECOMMENDATIONS.weekly;
  }

  if (/daily|day|today|to do|todo/.test(text)) {
    return AI_RECOMMENDATIONS.daily;
  }

  if (/show|all planners|catalog|products|what do you have/.test(text)) {
    return AI_RECOMMENDATIONS.all;
  }

  return {
    message: "I'd love to help! You can ask me about university planners, daily planning, weekly schedules, budgeting, wellness, meal planning or our free sample.",
    products: []
  };
}

function addAIMessage(message, type = "bot") {
  const container = document.getElementById("aiMessages");

  const messageElement = document.createElement("div");
  messageElement.className = `ai-message ${type}`;
  messageElement.textContent = message;

  container.appendChild(messageElement);
  container.scrollTop = container.scrollHeight;
}

function showAIRecommendations(recommendation) {
  const container = document.getElementById("aiMessages");

  if (!recommendation.products.length) return;

  const wrapper = document.createElement("div");
  wrapper.className = "ai-message bot";

  const list = document.createElement("div");
  list.className = "ai-recommendations";

  recommendation.products.slice(0, 5).forEach(id => {
    const product = getProduct(id);

    if (!product) return;

    const button = document.createElement("button");
    button.className = "ai-recommendation";
    button.dataset.aiProduct = product.id;

    const name = document.createElement("strong");
    name.textContent = product.name;

    const price = document.createElement("span");
    price.textContent = product.price === 0
      ? "FREE"
      : formatMoney(product.price);

    button.append(name, price);
    list.appendChild(button);
  });

  wrapper.appendChild(list);
  container.appendChild(wrapper);

  container.scrollTop = container.scrollHeight;
}

function sendAIMessage(message) {
  const text = message.trim();

  if (!text) return;

  addAIMessage(text, "user");

  const recommendation = getAIRecommendation(text);

  // Use a short delay to make the chat feel conversational.
  setTimeout(() => {
    addAIMessage(recommendation.message, "bot");
    showAIRecommendations(recommendation);
  }, 350);
}

document.getElementById("aiForm").addEventListener("submit", event => {
  event.preventDefault();

  const input = document.getElementById("aiInput");

  sendAIMessage(input.value);

  input.value = "";
});

document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => {
    sendAIMessage(button.dataset.prompt);
  });
});

/* =========================================
   OPEN / CLOSE AI PANEL
========================================= */

function toggleAI(forceClose = null) {
  const panel = document.getElementById("aiPanel");

  if (forceClose === false) {
    panel.classList.remove("open");
    return;
  }

  panel.classList.toggle("open");
}

document.getElementById("aiToggle").addEventListener("click", () => {
  toggleAI();
});

document.getElementById("aiClose").addEventListener("click", () => {
  toggleAI(false);
});

/* =========================================
   INITIALISE WEBSITE
========================================= */

function initialisePlanIt() {
  renderFeaturedProducts();
  renderExplore();
  updateCartCount();

  const startingPage = window.location.hash.replace("#", "");

  const validPages = [
    "home",
    "explore",
    "product",
    "cart",
    "checkout",
    "confirmation",
    "contact"
  ];

  if (validPages.includes(startingPage)) {
    showPage(startingPage);
  } else {
    showPage("home");
  }
}

initialisePlanIt();
