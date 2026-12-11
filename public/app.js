
const API = "/api";

let products = [];
let cart = [];
let activeDeals = [];
let currentCustomer = JSON.parse(localStorage.getItem("cravehubCustomer") || "null");

const DISCOUNT_PERCENT = 10;

const comboDeals = [
    { id:"family-feast", name:"Family Feast", items:[["Chicken Tikka Pizza",1],["Zinger Burger",4],["French Fries",1],["Cold Drink",2]], photo:"https://images.unsplash.com/photo-157 pizza" },
    { id:"pizza-lovers", name:"Pizza Lovers", items:[["Pepperoni Pizza",1],["Crispy Chicken Burger",2],["Garlic Bread",1],["Pepsi",2]] },
    { id:"bbq-special", name:"BBQ Special", items:[["BBQ Chicken Pizza",1],["BBQ Chicken Burger",2],["Chicken Wings",1],["Coca Cola",2]] },
    { id:"spicy-blast", name:"Spicy Blast", items:[["Fajita Pizza",1],["Spicy Beef Burger",2],["Cheese Fries",1],["Sprite",2]] },
    { id:"tikka-treat", name:"Tikka Treat", items:[["Malai Boti Pizza",1],["Grilled Chicken Burger",2],["Mozzarella Sticks",1],["Fresh Lime",2]] },
    { id:"cheese-lover", name:"Cheese Lover", items:[["Cheese Lover Pizza",1],["Double Cheese Burger",2],["Loaded Fries",1],["Mango Shake",2]] },
    { id:"veggie-combo", name:"Veggie Combo", items:[["Vegetable Pizza",1],["Mushroom Burger",2],["Onion Rings",1],["Mineral Water",2]] },
    { id:"creamy-tikka", name:"Creamy Tikka", items:[["Creamy Tikka Pizza",1],["Jalapeno Burger",2],["Chicken Nuggets",1],["Chocolate Shake",2]] },
    { id:"peri-peri", name:"Peri Peri Combo", items:[["Peri Peri Pizza",1],["Mexican Burger",2],["Chicken Popcorn",1],["Strawberry Shake",2]] },
    { id:"supreme-feast", name:"Supreme Feast", items:[["Supreme Pizza",1],["Tower Burger",2],["Coleslaw",1],["Orange Juice",2]] },
    { id:"classic-combo", name:"Classic Combo", items:[["Margherita Pizza",1],["Classic Beef Burger",2],["Crispy Cheese Burger",1],["French Fries",1],["Pepsi",2]] },
    { id:"crown-special", name:"Crown Special", items:[["Special Crown Pizza",1],["Crispy Cheese Burger",2],["Chicken Wings",1],["Cold Drink",2]] }
];

const productPhotos = {
    "Classic Beef Burger":"https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
    "Crispy Chicken Burger":"https://images.unsplash.com/photo-1606755962773-d324e0a13086",
    "Double Cheese Burger":"https://images.unsplash.com/photo-1553979459-d2229ba7433a",
    "Chicken Tikka Pizza":"https://images.unsplash.com/photo-1594007654729-407eedc4be65",
    "Pepperoni Pizza":"https://images.unsplash.com/photo-1628840042765-356cda07504e",
    "Loaded Fries":"https://images.unsplash.com/photo-1573080496219-bb080dd4f877",
    "Chicken Nuggets":"https://images.unsplash.com/photo-1562967914-608f82629710",
    "Cold Drink":"https://images.unsplash.com/photo-1544145945-f90425340c7e",
    "BBQ Chicken Burger":"https://images.unsplash.com/photo-1550547660-d9450f859349",
    "Zinger Burger":"https://images.unsplash.com/photo-1606755962773-d324e0a13086",
    "Mushroom Burger":"https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
    "Spicy Beef Burger":"https://images.unsplash.com/photo-1553979459-d2229ba7433a",
    "Grilled Chicken Burger":"https://images.unsplash.com/photo-1550547660-d9450f859349",
    "Jalapeno Burger":"https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
    "Crispy Cheese Burger":"https://images.unsplash.com/photo-1553979459-d2229ba7433a",
    "Mexican Burger":"https://images.unsplash.com/photo-1571091718767-18b5b1457 add",
    "Tower Burger":"https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
    "Fajita Pizza":"https://images.unsplash.com/photo-1594007654729-407eedc4be65",
    "Malai Boti Pizza":"https://images.unsplash.com/photo-1571407970349-bc81e7e96d47",
    "BBQ Chicken Pizza":"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
    "Cheese Lover Pizza":"https://images.unsplash.com/photo-1571407970349-bc81e7e96d47",
    "Vegetable Pizza":"https://images.unsplash.com/photo-1513104890138-7c749659a591",
    "Creamy Tikka Pizza":"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
    "Peri Peri Pizza":"https://images.unsplash.com/photo-1571407970349-bc81e7e96d47",
    "Supreme Pizza":"https://images.unsplash.com/photo-1594007654729-407eedc4be65",
    "Margherita Pizza":"https://images.unsplash.com/photo-1579751626657-72bc17010498",
    "Special Crown Pizza":"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
    "French Fries":"https://images.unsplash.com/photo-1573080496219-bb080dd4f877",
    "Cheese Fries":"https://images.unsplash.com/photo-1518013431117-eb1465fa5752",
    "Garlic Bread":"https://images.unsplash.com/photo-1619531040576-f94167406613",
    "Chicken Wings":"https://images.unsplash.com/photo-1527477396000-e27163b481c2",
    "Mozzarella Sticks":"https://images.unsplash.com/photo-1531749668029-2db88e4276c7",
    "Onion Rings":"https://images.unsplash.com/photo-1639024471283-03518883512d",
    "Chicken Popcorn":"https://images.unsplash.com/photo-1562967914-608f82629710",
    "Coleslaw":"https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
    "Pepsi":"https://images.unsplash.com/photo-1629203851122-3726ecdf080e",
    "Coca Cola":"https://images.unsplash.com/photo-1554866585-cd94860890b7",
    "Sprite":"https://images.unsplash.com/photo-1625772299848-391b6a1d8e5d",
    "Fresh Lime":"https://images.unsplash.com/photo-1513558161293-cdaf765edfd4",
    "Mango Shake":"https://images.unsplash.com/photo-1570197788417-0e82375c9371",
    "Chocolate Shake":"https://images.unsplash.com/photo-1572490122747-3968b75cc699",
    "Strawberry Shake":"https://images.unsplash.com/photo-1553787499-6f9133860278",
    "Mineral Water":"https://images.unsplash.com/photo-1523362628745-0c100150b504",
    "Orange Juice":"https://images.unsplash.com/photo-1600271886742-f049cd451bba"
};

const slides = [
    "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
    "https://images.unsplash.com/photo-1594007654729-407eedc4be65",
    "https://images.unsplash.com/photo-1573080496219-bb080dd4f877",
    "https://images.unsplash.com/photo-1527477396000-e27163b481c2"
];

let slideIndex = 0;
let slideTimer;

function money(value) {
    return "Rs. " + Number(value || 0).toLocaleString("en-PK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
    }[ch]));
}

function productName(p) {
    return p.product_name || p.ProductName || p.name || "";
}

function productId(p) {
    return Number(p.product_id ?? p.ProductID ?? p.id);
}

function productPrice(p) {
    return Number(p.price ?? p.Price ?? 0);
}

function productImage(p) {
    const name = productName(p);
    const databaseImage = p.image_url || p.ImageURL;

    if (databaseImage && /^https?:\/\//i.test(databaseImage)) {
        return databaseImage;
    }

    return productPhotos[name] || "https://images.unsplash.com/photo-1546549032-9571cd6b27df";
}

async function loadProducts() {
    try {
        const response = await fetch(`${API}/products`);
        if (!response.ok) throw new Error("Products could not be loaded.");

        products = await response.json();

        if (document.getElementById("foodGrid")) renderProducts();
        if (document.getElementById("dealsGrid")) renderSpecialDeals();
        updateCustomerUI();
        renderCart();
    } catch (error) {
        console.error(error);
        const grid = document.getElementById("foodGrid");
        if (grid) grid.innerHTML = "<p>Unable to load menu. Please refresh.</p>";
    }
}

function renderProducts(list = products) {
    const grid = document.getElementById("foodGrid");
    if (!grid) return;

    grid.innerHTML = list.map(p => `
        <article class="food-card">
            <img src="${safe(productImage(p))}" alt="${safe(productName(p))}" onerror="this.src='https://images.unsplash.com/photo-1546549032-9571cd6b27df'">
            <div class="food-info">
                <small>${safe(p.category_name || p.CategoryName || "Food")}</small>
                <h3>${safe(productName(p))}</h3>
                <p>${safe(p.description || p.Description || "Freshly prepared and delicious.")}</p>
                <div class="food-bottom">
                    <span class="price">${money(productPrice(p))}</span>
                    <button class="add-btn" onclick="addToCart(${productId(p)})">Add to Cart</button>
                </div>
            </div>
        </article>
    `).join("");

    if (!list.length) grid.innerHTML = "<p>No products found.</p>";
}

function renderSpecialDeals() {
    const grid = document.getElementById("dealsGrid");
    if (!grid) return;

    grid.innerHTML = comboDeals.map((deal, index) => {
        let original = 0;
        let available = true;

        const lines = deal.items.map(([name, qty]) => {
            const p = products.find(x => productName(x).toLowerCase() === name.toLowerCase());
            if (!p) {
                available = false;
                return `<li>${safe(name)} <b>× ${qty}</b></li>`;
            }
            original += productPrice(p) * qty;
            return `<li>${safe(name)} <b>× ${qty}</b></li>`;
        }).join("");

        const discounted = original * (1 - DISCOUNT_PERCENT / 100);

        return `
            <article class="deal-card">
                <img class="deal-photo" src="${safe(dealPhoto(index))}" alt="${safe(deal.name)}">
                <div class="deal-content">
                    <span class="deal-badge">SAVE 10%</span>
                    <h3>${safe(deal.name)}</h3>
                    <p class="deal-description">A delicious combination for you.</p>
                    <ul class="deal-items">${lines}</ul>
                    <p class="deal-original">Original: <s>${money(original)}</s></p>
                    <p class="deal-saving">You save: ${money(original - discounted)}</p>
                    <h3 class="deal-final">${money(discounted)}</h3>
                    <button class="deal-order-btn" ${available ? "" : "disabled"} onclick="orderDeal(${index})">Add Deal to Cart</button>
                </div>
            </article>
        `;
    }).join("");
}

function dealPhoto(index) {
    const photos = [
        "https://images.unsplash.com/photo-1594007654729-407eedc4be65",
        "https://images.unsplash.com/photo-1628840042765-356cda07504e",
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
        "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47",
        "https://images.unsplash.com/photo-1513104890138-7c749659a591",
        "https://images.unsplash.com/photo-1553979459-d2229ba7433a",
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
        "https://images.unsplash.com/photo-1573080496219-bb080dd4f877",
        "https://images.unsplash.com/photo-1527477396000-e27163b481c2",
        "https://images.unsplash.com/photo-1544145945-f90425340c7e",
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38"
    ];
    return photos[index];
}

function addToCart(id, quantity = 1) {
    const product = products.find(p => productId(p) === Number(id));
    if (!product) return alert("Product not found.");

    const existing = cart.find(item => item.productId === Number(id));

    if (existing) existing.quantity += quantity;
    else cart.push({
        productId: Number(id),
        name: productName(product),
        price: productPrice(product),
        image: productImage(product),
        quantity
    });

    validateActiveDeals();
    renderCart();
}

function orderDeal(index) {
    const deal = comboDeals[index];
    if (!deal) return;

    for (const [name, quantity] of deal.items) {
        const product = products.find(p => productName(p).toLowerCase() === name.toLowerCase());
        if (!product) {
            alert(`${name} is currently unavailable.`);
            return;
        }
    }

    deal.items.forEach(([name, quantity]) => {
        const product = products.find(p => productName(p).toLowerCase() === name.toLowerCase());
        const existing = cart.find(item => item.productId === productId(product));

        if (existing) existing.quantity += quantity;
        else cart.push({
            productId: productId(product),
            name: productName(product),
            price: productPrice(product),
            image: productImage(product),
            quantity
        });
    });

    if (!activeDeals.includes(deal.id)) activeDeals.push(deal.id);

    renderCart();
    openCart();
}

function validateActiveDeals() {
    activeDeals = activeDeals.filter(id => {
        const deal = comboDeals.find(d => d.id === id);
        if (!deal) return false;

        return deal.items.every(([name, required]) => {
            const product = products.find(p => productName(p).toLowerCase() === name.toLowerCase());
            if (!product) return false;

            const item = cart.find(c => c.productId === productId(product));
            return item && item.quantity >= required;
        });
    });
}

function getSubtotal() {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getDiscount() {
    let discount = 0;

    activeDeals.forEach(id => {
        const deal = comboDeals.find(d => d.id === id);
        if (!deal) return;

        let dealTotal = 0;
        deal.items.forEach(([name, quantity]) => {
            const p = products.find(x => productName(x).toLowerCase() === name.toLowerCase());
            if (p) dealTotal += productPrice(p) * quantity;
        });

        discount += dealTotal * DISCOUNT_PERCENT / 100;
    });

    return Math.min(discount, getSubtotal());
}

function renderCart() {
    const box = document.getElementById("cartItems");
    const count = document.getElementById("cartCount");
    const subtotalBox = document.getElementById("cartSubtotal");
    const discountBox = document.getElementById("cartDiscount");
    const totalBox = document.getElementById("cartTotal");

    if (count) count.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);

    if (box) {
        box.innerHTML = cart.length ? cart.map(item => `
            <div class="cart-row">
                <div>
                    <strong>${safe(item.name)}</strong>
                    <small>${money(item.price)} each</small>
                    <div class="qty">
                        <button onclick="changeQuantity(${item.productId},-1)">−</button>
                        <span>${item.quantity}</span>
                        <button onclick="changeQuantity(${item.productId},1)">+</button>
                    </div>
                </div>
                <strong>${money(item.price * item.quantity)}</strong>
            </div>
        `).join("") : "<p>Your cart is empty.</p>";
    }

    const subtotal = getSubtotal();
    const discount = getDiscount();

    if (subtotalBox) subtotalBox.textContent = money(subtotal);
    if (discountBox) discountBox.textContent = money(discount);
    if (totalBox) totalBox.textContent = money(subtotal - discount);
}

function changeQuantity(id, change) {
    const item = cart.find(x => x.productId === Number(id));
    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(x => x.productId !== Number(id));
    }

    validateActiveDeals();
    renderCart();
}

function openCart() {
    document.getElementById("cartPanel")?.classList.add("open");
    document.getElementById("cartOverlay")?.classList.add("show");
}

function closeCart() {
    document.getElementById("cartPanel")?.classList.remove("open");
    document.getElementById("cartOverlay")?.classList.remove("show");
}

function openAuth() {
    document.getElementById("authModal")?.classList.add("show");
}

function closeAuth() {
    document.getElementById("authModal")?.classList.remove("show");
}

function showLogin() {
    document.getElementById("loginForm")?.classList.remove("hidden");
    document.getElementById("signupForm")?.classList.add("hidden");
    document.getElementById("loginTab")?.classList.add("active");
    document.getElementById("signupTab")?.classList.remove("active");
    const title = document.getElementById("authTitle");
    if (title) title.textContent = "Login to CraveHub";
}

function showSignup() {
    document.getElementById("signupForm")?.classList.remove("hidden");
    document.getElementById("loginForm")?.classList.add("hidden");
    document.getElementById("signupTab")?.classList.add("active");
    document.getElementById("loginTab")?.classList.remove("active");
    const title = document.getElementById("authTitle");
    if (title) title.textContent = "Create Your Account";
}

function updateCustomerUI() {
    const auth = document.getElementById("authButton");
    const logoutBtn = document.getElementById("logoutButton");

    if (auth) auth.classList.toggle("hidden", !!currentCustomer);
    if (logoutBtn) logoutBtn.classList.toggle("hidden", !currentCustomer);

    const name = document.getElementById("customerName");
    const phone = document.getElementById("phone");

    if (currentCustomer) {
        if (name) name.value = currentCustomer.full_name || "";
        if (phone) phone.value = currentCustomer.phone || "";
    }
}

function logout() {
    localStorage.removeItem("cravehubCustomer");
    currentCustomer = null;
    updateCustomerUI();
    alert("You have logged out.");
}

document.getElementById("loginForm")?.addEventListener("submit", async event => {
    event.preventDefault();

    const message = document.getElementById("loginMessage");
    try {
        const response = await fetch(`${API}/login`, {
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({
                email:document.getElementById("loginEmail").value.trim(),
                password:document.getElementById("loginPassword").value
            })
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.message);

        currentCustomer = result.customer;
        localStorage.setItem("cravehubCustomer", JSON.stringify(currentCustomer));
        if (message) message.textContent = "";
        closeAuth();
        updateCustomerUI();
        alert("Login successful!");
    } catch (error) {
        if (message) message.textContent = error.message;
    }
});

document.getElementById("signupForm")?.addEventListener("submit", async event => {
    event.preventDefault();

    const message = document.getElementById("signupMessage");
    try {
        const response = await fetch(`${API}/register`, {
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({
                fullName:document.getElementById("signupName").value.trim(),
                email:document.getElementById("signupEmail").value.trim(),
                phone:document.getElementById("signupPhone").value.trim(),
                password:document.getElementById("signupPassword").value
            })
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.message);

        if (message) message.textContent = "Account created. Please login.";
        showLogin();
    } catch (error) {
        if (message) message.textContent = error.message;
    }
});

function openCheckout() {
    if (!cart.length) return alert("Your cart is empty.");

    if (!currentCustomer) {
        alert("Please login or create an account before ordering.");
        openAuth();
        return;
    }

    closeCart();
    updateCustomerUI();
    document.getElementById("checkoutModal")?.classList.add("show");
}

function closeCheckout() {
    document.getElementById("checkoutModal")?.classList.remove("show");
}

function updateOrderType() {
    const type = document.getElementById("orderType")?.value;
    const addressBox = document.getElementById("addressBox");
    const pickupNote = document.getElementById("pickupNote");
    const address = document.getElementById("address");
    const payment = document.getElementById("paymentMethod");

    const pickup = type === "Pickup";

    addressBox?.classList.toggle("hidden", pickup);
    pickupNote?.classList.toggle("hidden", !pickup);

    if (address) address.required = !pickup;

    if (payment) {
        const cashDelivery = payment.querySelector('option[value="Cash on Delivery"]');
        const cashPickup = payment.querySelector('option[value="Cash on Pickup"]');

        if (cashDelivery) cashDelivery.disabled = pickup;
        if (cashPickup) cashPickup.disabled = !pickup;

        if (pickup && payment.value === "Cash on Delivery") payment.value = "Cash on Pickup";
        if (!pickup && payment.value === "Cash on Pickup") payment.value = "Cash on Delivery";
    }
}

document.getElementById("orderType")?.addEventListener("change", updateOrderType);

document.getElementById("checkoutForm")?.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentCustomer) {
        alert("Please login first.");
        closeCheckout();
        openAuth();
        return;
    }

    const message = document.getElementById("checkoutMessage");
    const orderType = document.getElementById("orderType").value;
    const paymentMethod = document.getElementById("paymentMethod").value;

    const payload = {
        customerId: currentCustomer.customer_id,
        customerName: document.getElementById("customerName").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        orderType,
        paymentMethod,
        items: cart.map(item => ({
            productId:item.productId,
            quantity:item.quantity
        })),
        comboDeals:activeDeals
    };

    try {
        const response = await fetch(`${API}/orders`, {
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify(payload)
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Order failed.");

        alert(
            `Order placed successfully!\n\n` +
            `Tracking ID: ${result.trackingId}\n` +
            `Total: ${money(result.total)}\n` +
            `Payment Status: ${result.paymentStatus}\n\n` +
            `Use your Tracking ID and phone number on the Track Order page.`
        );

        cart = [];
        activeDeals = [];
        renderCart();
        closeCheckout();
        document.getElementById("checkoutForm").reset();
        updateOrderType();

    } catch (error) {
        if (message) message.textContent = error.message;
        else alert(error.message);
    }
});

function filterProducts() {
    const search = document.getElementById("searchInput")?.value.toLowerCase() || "";
    const active = document.querySelector(".filter.active");
    const category = active?.dataset.category || "all";

    const filtered = products.filter(p => {
        const name = productName(p).toLowerCase();
        const cat = String(p.category_name || "").toLowerCase();
        const matchesSearch = name.includes(search);
        const matchesCategory = category === "all" || cat === category;
        return matchesSearch && matchesCategory;
    });

    renderProducts(filtered);
}

document.getElementById("searchInput")?.addEventListener("input", filterProducts);

document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
        button.classList.add("active");
        filterProducts();
    });
});

function showSlide(index) {
    const image = document.getElementById("heroSlide");
    const dots = document.getElementById("sliderDots");
    if (!image || !dots) return;

    slideIndex = (index + slides.length) % slides.length;
    image.src = slides[slideIndex];

    dots.innerHTML = slides.map((_, i) =>
        `<button class="slider-dot ${i === slideIndex ? "active" : ""}" onclick="showSlide(${i})"></button>`
    ).join("");
}

function restartSlider() {
    clearInterval(slideTimer);
    slideTimer = setInterval(() => showSlide(slideIndex + 1), 4500);
}

document.getElementById("prevSlide")?.addEventListener("click", () => {
    showSlide(slideIndex - 1);
    restartSlider();
});

document.getElementById("nextSlide")?.addEventListener("click", () => {
    showSlide(slideIndex + 1);
    restartSlider();
});

showSlide(0);
restartSlider();
loadProducts();
updateCustomerUI();
renderCart();
