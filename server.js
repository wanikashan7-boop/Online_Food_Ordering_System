
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const path = require("path");
const { sql, poolPromise } = require("./db");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const ADMIN_SESSION_SECRET = process.env.ADMIN_SESSION_SECRET;

if (!ADMIN_USERNAME || !ADMIN_PASSWORD || !ADMIN_SESSION_SECRET) {
    console.error("Admin security environment variables are missing.");
    process.exit(1);
}

const SESSION_DURATION = 8 * 60 * 60 * 1000;

function createAdminToken() {
    const payload = Buffer.from(JSON.stringify({
        username: ADMIN_USERNAME,
        expires: Date.now() + SESSION_DURATION
    })).toString("base64url");

    const signature = crypto
        .createHmac("sha256", ADMIN_SESSION_SECRET)
        .update(payload)
        .digest("base64url");

    return `${payload}.${signature}`;
}

function verifyAdminToken(token) {
    try {
        if (!token || !token.includes(".")) {
            return false;
        }

        const [payload, signature] = token.split(".");

        const expectedSignature = crypto
            .createHmac("sha256", ADMIN_SESSION_SECRET)
            .update(payload)
            .digest("base64url");

        const actualBuffer = Buffer.from(signature);
        const expectedBuffer = Buffer.from(expectedSignature);

        if (
            actualBuffer.length !== expectedBuffer.length ||
            !crypto.timingSafeEqual(actualBuffer, expectedBuffer)
        ) {
            return false;
        }

        const data = JSON.parse(
            Buffer.from(payload, "base64url").toString()
        );

        return (
            data.username === ADMIN_USERNAME &&
            data.expires > Date.now()
        );
    } catch (error) {
        return false;
    }
}

function getAdminToken(req) {
    const cookies = req.headers.cookie || "";

    const adminCookie = cookies
        .split(";")
        .map(item => item.trim())
        .find(item => item.startsWith("cravehub_admin="));

    return adminCookie
        ? adminCookie.substring("cravehub_admin=".length)
        : null;
}

function requireAdmin(req, res, next) {
    const token = getAdminToken(req);

    if (!verifyAdminToken(token)) {
        return res.status(401).json({
            message: "Admin login required."
        });
    }

    next();
}

const paymentMethods = [
    "Cash on Delivery",
    "Cash on Pickup",
    "JazzCash",
    "Easypaisa"
];

const allowedStatuses = [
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

const comboDeals = [
    {
        id: "family-feast",
        items: [
            { name: "Chicken Tikka Pizza", quantity: 1 },
            { name: "Zinger Burger", quantity: 4 },
            { name: "French Fries", quantity: 1 },
            { name: "Cold Drink", quantity: 2 }
        ]
    },
    {
        id: "pizza-lovers",
        items: [
            { name: "Pepperoni Pizza", quantity: 1 },
            { name: "Crispy Chicken Burger", quantity: 2 },
            { name: "Garlic Bread", quantity: 1 },
            { name: "Pepsi", quantity: 2 }
        ]
    },
    {
        id: "bbq-special",
        items: [
            { name: "BBQ Chicken Pizza", quantity: 1 },
            { name: "BBQ Chicken Burger", quantity: 2 },
            { name: "Chicken Wings", quantity: 1 },
            { name: "Coca Cola", quantity: 2 }
        ]
    },
    {
        id: "spicy-blast",
        items: [
            { name: "Fajita Pizza", quantity: 1 },
            { name: "Spicy Beef Burger", quantity: 2 },
            { name: "Cheese Fries", quantity: 1 },
            { name: "Sprite", quantity: 2 }
        ]
    },
    {
        id: "tikka-treat",
        items: [
            { name: "Malai Boti Pizza", quantity: 1 },
            { name: "Grilled Chicken Burger", quantity: 2 },
            { name: "Mozzarella Sticks", quantity: 1 },
            { name: "Fresh Lime", quantity: 2 }
        ]
    },
    {
        id: "cheese-lover",
        items: [
            { name: "Cheese Lover Pizza", quantity: 1 },
            { name: "Double Cheese Burger", quantity: 2 },
            { name: "Loaded Fries", quantity: 1 },
            { name: "Mango Shake", quantity: 2 }
        ]
    },
    {
        id: "veggie-combo",
        items: [
            { name: "Vegetable Pizza", quantity: 1 },
            { name: "Mushroom Burger", quantity: 2 },
            { name: "Onion Rings", quantity: 1 },
            { name: "Mineral Water", quantity: 2 }
        ]
    },
    {
        id: "creamy-tikka",
        items: [
            { name: "Creamy Tikka Pizza", quantity: 1 },
            { name: "Jalapeno Burger", quantity: 2 },
            { name: "Chicken Nuggets", quantity: 1 },
            { name: "Chocolate Shake", quantity: 2 }
        ]
    },
    {
        id: "peri-peri",
        items: [
            { name: "Peri Peri Pizza", quantity: 1 },
            { name: "Mexican Burger", quantity: 2 },
            { name: "Chicken Popcorn", quantity: 1 },
            { name: "Strawberry Shake", quantity: 2 }
        ]
    },
    {
        id: "supreme-feast",
        items: [
            { name: "Supreme Pizza", quantity: 1 },
            { name: "Tower Burger", quantity: 2 },
            { name: "Coleslaw", quantity: 1 },
            { name: "Orange Juice", quantity: 2 }
        ]
    },
    {
        id: "classic-combo",
        items: [
            { name: "Margherita Pizza", quantity: 1 },
            { name: "Classic Beef Burger", quantity: 2 },
            { name: "Crispy Cheese Burger", quantity: 1 },
            { name: "French Fries", quantity: 1 },
            { name: "Pepsi", quantity: 2 }
        ]
    },
    {
        id: "crown-special",
        items: [
            { name: "Special Crown Pizza", quantity: 1 },
            { name: "Crispy Cheese Burger", quantity: 2 },
            { name: "Chicken Wings", quantity: 1 },
            { name: "Cold Drink", quantity: 2 }
        ]
    }
];

function generateTrackingId(orderId) {
    const year = new Date().getFullYear();
    return `CH-${year}-${String(orderId).padStart(6, "0")}`;
}

function getItemProductId(item) {
    return Number(
        item.productId ??
        item.product_id ??
        item.ProductID ??
        item.id
    );
}

function getItemQuantity(item) {
    return Number(item.quantity ?? item.Quantity);
}

/* ADMIN LOGIN */

app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;

    if (
        typeof username !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({
            message: "Username and password are required."
        });
    }

    const usernameBuffer = Buffer.from(username);
    const expectedUsernameBuffer = Buffer.from(ADMIN_USERNAME);
    const passwordBuffer = Buffer.from(password);
    const expectedPasswordBuffer = Buffer.from(ADMIN_PASSWORD);

    const validUsername =
        usernameBuffer.length === expectedUsernameBuffer.length &&
        crypto.timingSafeEqual(
            usernameBuffer,
            expectedUsernameBuffer
        );

    const validPassword =
        passwordBuffer.length === expectedPasswordBuffer.length &&
        crypto.timingSafeEqual(
            passwordBuffer,
            expectedPasswordBuffer
        );

    if (!validUsername || !validPassword) {
        return res.status(401).json({
            message: "Invalid username or password."
        });
    }

    const token = createAdminToken();

    res.setHeader(
        "Set-Cookie",
        `cravehub_admin=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`
    );

    res.json({
        message: "Admin login successful!"
    });
});

app.get("/api/admin/session", requireAdmin, (req, res) => {
    res.json({
        authenticated: true
    });
});

app.post("/api/admin/logout", (req, res) => {
    res.setHeader(
        "Set-Cookie",
        "cravehub_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0"
    );

    res.json({
        message: "Logged out successfully."
    });
});

/* PROTECT ADMIN DASHBOARD PAGE */

app.get("/admin.html", (req, res) => {
    const token = getAdminToken(req);

    if (!verifyAdminToken(token)) {
        return res.redirect("/admin-login.html");
    }

    res.sendFile(
        path.join(__dirname, "public", "admin.html")
    );
});

/* PUBLIC STATIC FILES */

app.use(express.static(path.join(__dirname, "public")));

/* PROTECT ALL ADMIN APIs */

app.use("/api/admin", requireAdmin);

/* PRODUCTS */

app.get("/api/products", async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(`
            SELECT
                p.ProductID AS product_id,
                p.ProductName AS product_name,
                p.Description AS description,
                p.Price AS price,
                p.ImageURL AS image_url,
                c.CategoryName AS category_name
            FROM Products p
            LEFT JOIN Categories c
                ON p.CategoryID = c.CategoryID
            WHERE p.Available = 1
            ORDER BY p.ProductID
        `);

        res.json(result.recordset);
    } catch (error) {
        console.error("Products Error:", error);
        res.status(500).json({
            message: "Unable to load products."
        });
    }
});

/* CUSTOMER REGISTER */

app.post("/api/register", async (req, res) => {
    try {
        const { fullName, email, password, phone } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required."
            });
        }

        const pool = await poolPromise;

        const existing = await pool.request()
            .input("email", sql.NVarChar, email)
            .query(`
                SELECT CustomerID
                FROM Customers
                WHERE Email = @email
            `);

        if (existing.recordset.length > 0) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const result = await pool.request()
            .input("fullName", sql.NVarChar, fullName)
            .input("email", sql.NVarChar, email)
            .input("passwordHash", sql.NVarChar, passwordHash)
            .input("phone", sql.NVarChar, phone || null)
            .query(`
                INSERT INTO Customers
                    (FullName, Email, PasswordHash, Phone)
                OUTPUT
                    INSERTED.CustomerID AS customer_id,
                    INSERTED.FullName AS full_name,
                    INSERTED.Email AS email,
                    INSERTED.Phone AS phone
                VALUES
                    (@fullName, @email, @passwordHash, @phone)
            `);

        res.status(201).json({
            message: "Registration successful!",
            customer: result.recordset[0]
        });

    } catch (error) {
        console.error("Register Error:", error);
        res.status(500).json({
            message: "Registration failed."
        });
    }
});

/* CUSTOMER LOGIN */

app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input("email", sql.NVarChar, email)
            .query(`
                SELECT
                    CustomerID,
                    FullName,
                    Email,
                    PasswordHash,
                    Phone
                FROM Customers
                WHERE Email = @email
            `);

        if (!result.recordset.length) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const customer = result.recordset[0];

        const validPassword = await bcrypt.compare(
            password,
            customer.PasswordHash
        );

        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        res.json({
            message: "Login successful!",
            customer: {
                customer_id: customer.CustomerID,
                full_name: customer.FullName,
                email: customer.Email,
                phone: customer.Phone
            }
        });

    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({
            message: "Login failed."
        });
    }
});

/* PLACE ORDER */

app.post("/api/orders", async (req, res) => {
    const transaction = new sql.Transaction(await poolPromise);

    try {
        const {
            customerId,
            customerName,
            phone,
            address,
            orderType,
            paymentMethod,
            items,
            comboDeals: selectedDeals
        } = req.body;

        if (!customerId || !customerName || !phone) {
            return res.status(400).json({
                message: "Please login and provide your name and phone."
            });
        }

        if (!["Delivery", "Pickup"].includes(orderType)) {
            return res.status(400).json({
                message: "Invalid order type."
            });
        }

        if (orderType === "Delivery" && !address?.trim()) {
            return res.status(400).json({
                message: "Delivery address is required."
            });
        }

        if (!paymentMethods.includes(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method."
            });
        }

        if (
            orderType === "Delivery" &&
            paymentMethod === "Cash on Pickup"
        ) {
            return res.status(400).json({
                message: "Cash on Pickup is only available for pickup orders."
            });
        }

        if (
            orderType === "Pickup" &&
            paymentMethod === "Cash on Delivery"
        ) {
            return res.status(400).json({
                message: "Cash on Delivery is not available for pickup orders."
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty."
            });
        }

        const mergedItems = new Map();

        for (const item of items) {
            const productId = getItemProductId(item);
            const quantity = getItemQuantity(item);

            if (
                !Number.isInteger(productId) ||
                !Number.isInteger(quantity) ||
                productId <= 0 ||
                quantity <= 0
            ) {
                return res.status(400).json({
                    message: "Invalid product or quantity."
                });
            }

            mergedItems.set(
                productId,
                (mergedItems.get(productId) || 0) + quantity
            );
        }

        const dealIds = Array.isArray(selectedDeals)
            ? [...new Set(selectedDeals)]
            : [];

        const validDeals = [];

        for (const dealId of dealIds) {
            const deal = comboDeals.find(item => item.id === dealId);

            if (!deal) {
                return res.status(400).json({
                    message: "Invalid combo deal selected."
                });
            }

            validDeals.push(deal);
        }

        await transaction.begin();

        const customerCheck = await new sql.Request(transaction)
            .input("customerId", sql.Int, customerId)
            .query(`
                SELECT CustomerID
                FROM Customers
                WHERE CustomerID = @customerId
            `);

        if (!customerCheck.recordset.length) {
            await transaction.rollback();

            return res.status(400).json({
                message: "Customer account not found. Please login again."
            });
        }

        const productResult = await new sql.Request(transaction)
            .query(`
                SELECT ProductID, ProductName, Price
                FROM Products
                WHERE Available = 1
            `);

        const productMap = new Map(
            productResult.recordset.map(product => [
                product.ProductID,
                product
            ])
        );

        let subtotal = 0;
        const orderItems = [];

        for (const [productId, quantity] of mergedItems) {
            const product = productMap.get(productId);

            if (!product) {
                await transaction.rollback();

                return res.status(400).json({
                    message: `Product ID ${productId} is unavailable.`
                });
            }

            const price = Number(product.Price);

            subtotal += price * quantity;

            orderItems.push({
                productId,
                quantity,
                price
            });
        }

        const cartByName = new Map();

        for (const orderItem of orderItems) {
            const product = productMap.get(orderItem.productId);
            const name = product.ProductName.toLowerCase();

            cartByName.set(
                name,
                (cartByName.get(name) || 0) + orderItem.quantity
            );
        }

        let discount = 0;

        for (const deal of validDeals) {
            let dealSubtotal = 0;

            for (const requiredItem of deal.items) {
                const name = requiredItem.name.toLowerCase();
                const availableQuantity = cartByName.get(name) || 0;

                if (availableQuantity < requiredItem.quantity) {
                    await transaction.rollback();

                    return res.status(400).json({
                        message: `Cart does not contain all items for ${deal.id}.`
                    });
                }

                const product = productResult.recordset.find(
                    p => p.ProductName.toLowerCase() === name
                );

                if (!product) {
                    await transaction.rollback();

                    return res.status(400).json({
                        message: `Deal product ${requiredItem.name} is unavailable.`
                    });
                }

                dealSubtotal +=
                    Number(product.Price) * requiredItem.quantity;
            }

            discount += dealSubtotal * 0.10;
        }

        discount = Math.min(discount, subtotal);

        const total = Math.max(0, subtotal - discount);

        const insertOrder = await new sql.Request(transaction)
            .input("customerId", sql.Int, customerId)
            .input("customerName", sql.NVarChar, customerName)
            .input("phone", sql.NVarChar, phone)
            .input(
                "address",
                sql.NVarChar,
                orderType === "Pickup" ? "Customer Pickup" : address
            )
            .input("orderType", sql.NVarChar, orderType)
            .input("subtotal", sql.Decimal(12, 2), subtotal)
            .input("discount", sql.Decimal(12, 2), discount)
            .input("total", sql.Decimal(12, 2), total)
            .input("paymentMethod", sql.NVarChar, paymentMethod)
            .query(`
                INSERT INTO Orders
                (
                    CustomerID,
                    CustomerName,
                    Phone,
                    DeliveryAddress,
                    OrderType,
                    SubtotalAmount,
                    DiscountAmount,
                    TotalAmount,
                    PaymentMethod,
                    PaymentStatus,
                    OrderStatus
                )
                OUTPUT INSERTED.OrderID AS orderId
                VALUES
                (
                    @customerId,
                    @customerName,
                    @phone,
                    @address,
                    @orderType,
                    @subtotal,
                    @discount,
                    @total,
                    @paymentMethod,
                    'Pending',
                    'Preparing'
                )
            `);

        const orderId = insertOrder.recordset[0].orderId;
        const trackingId = generateTrackingId(orderId);

        await new sql.Request(transaction)
            .input("orderId", sql.Int, orderId)
            .input("trackingId", sql.NVarChar, trackingId)
            .query(`
                UPDATE Orders
                SET TrackingID = @trackingId
                WHERE OrderID = @orderId
            `);

        for (const item of orderItems) {
            await new sql.Request(transaction)
                .input("orderId", sql.Int, orderId)
                .input("productId", sql.Int, item.productId)
                .input("quantity", sql.Int, item.quantity)
                .input("price", sql.Decimal(12, 2), item.price)
                .query(`
                    INSERT INTO OrderItems
                        (OrderID, ProductID, Quantity, UnitPrice)
                    VALUES
                        (@orderId, @productId, @quantity, @price)
                `);
        }

        await transaction.commit();

        res.status(201).json({
            message: "Order placed successfully!",
            orderId,
            trackingId,
            subtotal: Number(subtotal.toFixed(2)),
            discount: Number(discount.toFixed(2)),
            total: Number(total.toFixed(2)),
            orderType,
            orderStatus: "Preparing",
            paymentMethod,
            paymentStatus: "Pending"
        });

    } catch (error) {
        try {
            if (transaction._aborted !== true) {
                await transaction.rollback();
            }
        } catch (rollbackError) {
            console.error("Rollback Error:", rollbackError.message);
        }

        console.error("Order Error:", error);

        res.status(500).json({
            message: "Unable to place order. Please try again."
        });
    }
});

/* TRACK ORDER */

app.get("/api/track-order/:trackingId", async (req, res) => {
    try {
        const { trackingId } = req.params;
        const phone = String(req.query.phone || "").trim();

        if (!phone) {
            return res.status(400).json({
                message: "Phone number is required."
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input("trackingId", sql.NVarChar, trackingId)
            .input("phone", sql.NVarChar, phone)
            .query(`
                SELECT
                    OrderID AS order_id,
                    TrackingID AS tracking_id,
                    CustomerName AS customer_name,
                    OrderType AS order_type,
                    DeliveryAddress AS delivery_address,
                    TotalAmount AS total_amount,
                    OrderStatus AS order_status,
                    PaymentMethod AS payment_method,
                    PaymentStatus AS payment_status,
                    CreatedAt AS created_at,
                    ReadyAt AS ready_at
                FROM Orders
                WHERE TrackingID = @trackingId
                AND Phone = @phone
            `);

        if (!result.recordset.length) {
            return res.status(404).json({
                message: "Order not found. Please check your Tracking ID and phone number."
            });
        }

        res.json(result.recordset[0]);

    } catch (error) {
        console.error("Tracking Error:", error);
        res.status(500).json({
            message: "Unable to track order."
        });
    }
});

/* ADMIN ORDERS */

app.get("/api/admin/orders", async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(`
            SELECT
                o.OrderID AS order_id,
                o.TrackingID AS tracking_id,
                o.CustomerName AS customer_name,
                o.Phone AS phone,
                o.DeliveryAddress AS delivery_address,
                o.OrderType AS order_type,
                o.SubtotalAmount AS subtotal_amount,
                o.DiscountAmount AS discount_amount,
                o.TotalAmount AS total_amount,
                o.PaymentMethod AS payment_method,
                o.PaymentStatus AS payment_status,
                o.OrderStatus AS order_status,
                o.CreatedAt AS created_at,
                o.ReadyAt AS ready_at,
                STRING_AGG(
                    CONCAT(p.ProductName, ' x ', oi.Quantity),
                    ', '
                ) AS items
            FROM Orders o
            LEFT JOIN OrderItems oi
                ON o.OrderID = oi.OrderID
            LEFT JOIN Products p
                ON oi.ProductID = p.ProductID
            GROUP BY
                o.OrderID,
                o.TrackingID,
                o.CustomerName,
                o.Phone,
                o.DeliveryAddress,
                o.OrderType,
                o.SubtotalAmount,
                o.DiscountAmount,
                o.TotalAmount,
                o.PaymentMethod,
                o.PaymentStatus,
                o.OrderStatus,
                o.CreatedAt,
                o.ReadyAt
            ORDER BY o.OrderID DESC
        `);

        res.json(result.recordset);

    } catch (error) {
        console.error("Admin Orders Error:", error);
        res.status(500).json({
            message: "Unable to load orders."
        });
    }
});

/* UPDATE ORDER */

app.patch("/api/admin/orders/:id", async (req, res) => {
    try {
        const orderId = Number(req.params.id);
        const { status, paymentStatus } = req.body;

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: "Invalid order ID."
            });
        }

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status."
            });
        }

        if (
            paymentStatus &&
            !paymentStatuses.includes(paymentStatus)
        ) {
            return res.status(400).json({
                message: "Invalid payment status."
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input("orderId", sql.Int, orderId)
            .input("status", sql.NVarChar, status || null)
            .input("paymentStatus", sql.NVarChar, paymentStatus || null)
            .query(`
                UPDATE Orders
                SET
                    OrderStatus = COALESCE(@status, OrderStatus),
                    PaymentStatus = COALESCE(@paymentStatus, PaymentStatus),
                    ReadyAt = CASE
                        WHEN @status IN ('Ready for Pickup', 'Ready for Dispatch')
                            THEN COALESCE(ReadyAt, SYSDATETIME())
                        ELSE ReadyAt
                    END
                WHERE OrderID = @orderId;

                SELECT @@ROWCOUNT AS affected;
            `);

        if (!result.recordset[0].affected) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        res.json({
            message: "Order updated successfully!"
        });

    } catch (error) {
        console.error("Admin Update Error:", error);
        res.status(500).json({
            message: "Unable to update order."
        });
    }
});

/* ADMIN ANALYTICS */

app.get("/api/admin/analytics", async (req, res) => {
    try {
        const pool = await poolPromise;

        const summary = await pool.request().query(`
            SELECT
                COUNT(*) AS total_orders,
                SUM(CASE
                    WHEN CAST(CreatedAt AS DATE) = CAST(GETDATE() AS DATE)
                    THEN 1 ELSE 0
                END) AS today_orders,
                COALESCE(SUM(CASE
                    WHEN CAST(CreatedAt AS DATE) = CAST(GETDATE() AS DATE)
                    THEN TotalAmount ELSE 0
                END), 0) AS today_sales,
                COALESCE(SUM(CASE
                    WHEN PaymentStatus = 'Paid'
                    AND CAST(CreatedAt AS DATE) = CAST(GETDATE() AS DATE)
                    THEN TotalAmount ELSE 0
                END), 0) AS payments_collected_today,
                COALESCE(SUM(CASE
                    WHEN PaymentStatus = 'Pending'
                    THEN TotalAmount ELSE 0
                END), 0) AS pending_payments,
                SUM(CASE WHEN OrderType = 'Delivery' THEN 1 ELSE 0 END)
                    AS delivery_orders,
                SUM(CASE WHEN OrderType = 'Pickup' THEN 1 ELSE 0 END)
                    AS pickup_orders
            FROM Orders
        `);

        const popular = await pool.request().query(`
            SELECT TOP 5
                p.ProductName AS product_name,
                SUM(oi.Quantity) AS total_sold
            FROM OrderItems oi
            INNER JOIN Products p
                ON oi.ProductID = p.ProductID
            INNER JOIN Orders o
                ON oi.OrderID = o.OrderID
            WHERE o.OrderStatus <> 'Cancelled'
            GROUP BY p.ProductName
            ORDER BY SUM(oi.Quantity) DESC
        `);

        const revenue = await pool.request().query(`
            SELECT
                CAST(CreatedAt AS DATE) AS sale_date,
                SUM(TotalAmount) AS revenue
            FROM Orders
            WHERE OrderStatus <> 'Cancelled'
            GROUP BY CAST(CreatedAt AS DATE)
            ORDER BY sale_date DESC
        `);

        res.json({
            summary: summary.recordset[0],
            popularProducts: popular.recordset,
            dailyRevenue: revenue.recordset
        });

    } catch (error) {
        console.error("Analytics Error:", error);
        res.status(500).json({
            message: "Unable to load analytics."
        });
    }
});

/* HEALTH CHECK */

app.get("/api/health", (req, res) => {
    res.json({
        message: "CraveHub API is running."
    });
});

/* WEBSITE HOME PAGE */

app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
    console.log(`CraveHub running at http://localhost:${PORT}`);
});
