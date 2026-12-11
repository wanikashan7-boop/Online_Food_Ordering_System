
const statuses = [
    "Pending",
    "Preparing",
    "Ready for Pickup",
    "Ready for Dispatch",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
];

const paymentStatuses = [
    "Pending",
    "Paid",
    "Failed",
    "Refunded"
];

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[character]));
}

function money(value) {
    return "Rs. " + Number(value || 0).toLocaleString("en-PK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

async function checkAdminSession() {
    try {
        const response = await fetch("/api/admin/session");

        if (!response.ok) {
            window.location.replace("/admin-login.html");
            return false;
        }

        return true;

    } catch (error) {
        window.location.replace("/admin-login.html");
        return false;
    }
}

async function adminLogout() {
    try {
        await fetch("/api/admin/logout", {
            method: "POST"
        });

        window.location.replace("/admin-login.html");

    } catch (error) {
        alert("Unable to logout. Please try again.");
    }
}

async function loadDashboard() {
    await Promise.all([
        loadAnalytics(),
        loadOrders()
    ]);
}

async function loadAnalytics() {
    try {
        const response = await fetch("/api/admin/analytics");
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load analytics.");
        }

        const summary = data.summary || {};

        document.getElementById("totalOrders").textContent =
            summary.total_orders || 0;

        document.getElementById("todayOrders").textContent =
            summary.today_orders || 0;

        document.getElementById("todaySales").textContent =
            money(summary.today_sales);

        document.getElementById("collectedToday").textContent =
            money(summary.payments_collected_today);

        document.getElementById("pendingPayments").textContent =
            money(summary.pending_payments);

        document.getElementById("deliveryOrders").textContent =
            summary.delivery_orders || 0;

        document.getElementById("pickupOrders").textContent =
            summary.pickup_orders || 0;

        const popularBox = document.getElementById("popularProducts");
        const popular = data.popularProducts || [];

        popularBox.innerHTML = popular.length
            ? popular.map((item, index) => `
                <div class="admin-report-row">
                    <strong>${index + 1}. ${safe(item.product_name)}</strong>
                    <span>${Number(item.total_sold)} sold</span>
                </div>
            `).join("")
            : "<p>No product sales yet.</p>";

        const revenueBox = document.getElementById("dailyRevenue");
        const revenue = data.dailyRevenue || [];

        revenueBox.innerHTML = revenue.length
            ? revenue.map(item => `
                <div class="admin-report-row">
                    <strong>${new Date(item.sale_date).toLocaleDateString()}</strong>
                    <span>${money(item.revenue)}</span>
                </div>
            `).join("")
            : "<p>No revenue records yet.</p>";

    } catch (error) {
        document.getElementById("popularProducts").textContent =
            error.message;

        document.getElementById("dailyRevenue").textContent =
            error.message;
    }
}

async function loadOrders() {
    const box = document.getElementById("adminOrders");

    try {
        const response = await fetch("/api/admin/orders");
        const rows = await response.json();

        if (!response.ok) {
            throw new Error(rows.message || "Unable to load orders.");
        }

        if (!rows.length) {
            box.innerHTML = "<p>No orders have been placed yet.</p>";
            return;
        }

        box.innerHTML = rows.map(order => {
            const statusOptions = statuses.map(status => `
                <option value="${status}" ${status === order.order_status ? "selected" : ""}>
                    ${status}
                </option>
            `).join("");

            const paymentOptions = paymentStatuses.map(status => `
                <option value="${status}" ${status === order.payment_status ? "selected" : ""}>
                    ${status}
                </option>
            `).join("");

            return `
                <article class="admin-order-card">

                    <div class="admin-order-heading">
                        <strong>
                            Order #${Number(order.order_id)} — ${safe(order.customer_name)}
                        </strong>

                        <strong>${money(order.total_amount)}</strong>
                    </div>

                    <p><strong>Tracking ID:</strong> ${safe(order.tracking_id)}</p>
                    <p><strong>Products:</strong> ${safe(order.items)}</p>
                    <p><strong>Phone:</strong> ${safe(order.phone)}</p>
                    <p><strong>Order Type:</strong> ${safe(order.order_type)}</p>
                    <p><strong>Address:</strong> ${safe(order.delivery_address)}</p>

                    <div class="admin-price-details">
                        <p>Subtotal: ${money(order.subtotal_amount)}</p>
                        <p>Discount: ${money(order.discount_amount)}</p>
                        <p><strong>Total: ${money(order.total_amount)}</strong></p>
                    </div>

                    <p>
                        <strong>Payment Method:</strong>
                        ${safe(order.payment_method)}
                    </p>

                    <label>
                        Payment Status

                        <select id="payment-${Number(order.order_id)}">
                            ${paymentOptions}
                        </select>
                    </label>

                    <label>
                        Order Status

                        <select id="status-${Number(order.order_id)}">
                            ${statusOptions}
                        </select>
                    </label>

                    <button
                        class="primary-btn admin-update-btn"
                        onclick="updateOrder(${Number(order.order_id)})">
                        Update Order
                    </button>

                    <p class="admin-date">
                        Order Date:
                        ${order.created_at
                            ? new Date(order.created_at).toLocaleString()
                            : "N/A"}
                    </p>

                </article>
            `;
        }).join("");

    } catch (error) {
        box.textContent = error.message;
    }
}

async function updateOrder(id) {
    const status = document.getElementById(`status-${id}`).value;
    const paymentStatus = document.getElementById(`payment-${id}`).value;

    if (paymentStatus === "Paid") {
        const confirmed = confirm(
            "Confirm that this payment has actually been received before marking it Paid?"
        );

        if (!confirmed) return;
    }

    try {
        const response = await fetch(`/api/admin/orders/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status,
                paymentStatus
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Order update failed.");
        }

        alert(result.message);
        await loadDashboard();

    } catch (error) {
        alert(error.message);
    }
}

async function initializeAdminDashboard() {
    const isAuthenticated = await checkAdminSession();

    if (!isAuthenticated) {
        return;
    }

    await loadDashboard();

    setInterval(loadDashboard, 30000);
}

initializeAdminDashboard();
