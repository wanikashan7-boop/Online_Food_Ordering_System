CREATE DATABASE OnlineFoodSystem;
GO
USE OnlineFoodSystem;
GO

USE OnlineFoodSystem;
GO

-- 1. Customers Table
CREATE TABLE Customers (
    CustomerID INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(120) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    Phone NVARCHAR(25),
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- 2. Categories Table
CREATE TABLE Categories (
    CategoryID INT IDENTITY(1,1) PRIMARY KEY,
    CategoryName NVARCHAR(60) NOT NULL UNIQUE
);
GO

-- 3. Products Table
CREATE TABLE Products (
    ProductID INT IDENTITY(1,1) PRIMARY KEY,
    CategoryID INT,
    ProductName NVARCHAR(120) NOT NULL,
    Description NVARCHAR(MAX),
    Price DECIMAL(10,2) NOT NULL,
    ImageURL NVARCHAR(500),
    Available BIT DEFAULT 1,
    FOREIGN KEY (CategoryID) REFERENCES Categories(CategoryID)
);
GO

-- 4. Orders Table
CREATE TABLE Orders (
    OrderID INT IDENTITY(1,1) PRIMARY KEY,
    CustomerID INT NULL,
    CustomerName NVARCHAR(100) NOT NULL,
    Phone NVARCHAR(25) NOT NULL,
    DeliveryAddress NVARCHAR(MAX) NOT NULL,
    TotalAmount DECIMAL(10,2) NOT NULL,
    OrderStatus NVARCHAR(30) DEFAULT 'Pending',
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (CustomerID)
        REFERENCES Customers(CustomerID)
        ON DELETE SET NULL,
    CONSTRAINT CK_OrderStatus CHECK (
        OrderStatus IN (
            'Pending',
            'Preparing',
            'Out for Delivery',
            'Delivered',
            'Cancelled'
        )
    )
);
GO

-- 5. Order Items Table
CREATE TABLE OrderItems (
    OrderItemID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT NOT NULL,
    ProductID INT NOT NULL,
    Quantity INT NOT NULL,
    UnitPrice DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (OrderID)
        REFERENCES Orders(OrderID)
        ON DELETE CASCADE,
    FOREIGN KEY (ProductID)
        REFERENCES Products(ProductID),
    CONSTRAINT CK_OrderItems_Quantity CHECK (Quantity > 0)
);
GO

-- Insert Categories
INSERT INTO Categories (CategoryName)
VALUES
('Burgers'),
('Pizza'),
('Sides'),
('Drinks');
GO

-- Insert Food Products
INSERT INTO Products
(CategoryID, ProductName, Description, Price, ImageURL)
VALUES
(1, 'Classic Beef Burger', 'Beef burger with cheese', 650,
'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700'),

(1, 'Crispy Chicken Burger', 'Crispy chicken burger', 590,
'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=700'),

(1, 'Double Cheese Burger', 'Double patty cheese burger', 850,
'https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=700'),

(2, 'Chicken Tikka Pizza', 'Chicken tikka pizza', 1250,
'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700'),

(2, 'Pepperoni Pizza', 'Pepperoni with mozzarella', 1450,
'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=700'),

(3, 'Loaded Fries', 'Fries with cheese and sauce', 450,
'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700'),

(3, 'Chicken Nuggets', 'Crispy chicken nuggets', 520,
'https://images.unsplash.com/photo-1562967914-608f82629710?w=700'),

(4, 'Cold Drink', 'Chilled soft drink', 180,
'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=700');
GO


SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE';
GO

SELECT * FROM Categories;
SELECT * FROM Products;







USE OnlineFoodSystem;

IF COL_LENGTH('dbo.Orders', 'OrderType') IS NULL
BEGIN
    ALTER TABLE dbo.Orders
    ADD OrderType VARCHAR(20) NOT NULL
        CONSTRAINT DF_Orders_OrderType DEFAULT 'Delivery';
END;

SELECT OrderID, CustomerName, OrderType, TotalAmount
FROM dbo.Orders;




USE OnlineFoodSystem;

IF COL_LENGTH('dbo.Orders', 'SubtotalAmount') IS NULL
BEGIN
    ALTER TABLE dbo.Orders
    ADD SubtotalAmount DECIMAL(10,2) NOT NULL
        CONSTRAINT DF_Orders_SubtotalAmount DEFAULT 0;
END;

IF COL_LENGTH('dbo.Orders', 'DiscountAmount') IS NULL
BEGIN
    ALTER TABLE dbo.Orders
    ADD DiscountAmount DECIMAL(10,2) NOT NULL
        CONSTRAINT DF_Orders_DiscountAmount DEFAULT 0;
END;

SELECT COLUMN_NAME, DATA_TYPE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'Orders'
ORDER BY ORDINAL_POSITION;

USE OnlineFoodSystem;

SELECT
    TABLE_NAME,
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME IN ('Orders', 'OrderItems', 'Products', 'Customers')
ORDER BY TABLE_NAME, ORDINAL_POSITION;


USE OnlineFoodSystem;

ALTER TABLE Orders
ADD TrackingID NVARCHAR(30) NULL;

UPDATE Orders
SET TrackingID = CONCAT(
    'CH-',
    YEAR(CreatedAt),
    '-',
    RIGHT('000000' + CAST(OrderID AS VARCHAR(6)), 6)
)
WHERE TrackingID IS NULL;

CREATE UNIQUE INDEX UX_Orders_TrackingID
ON Orders(TrackingID)
WHERE TrackingID IS NOT NULL;


UPDATE Orders
SET TrackingID = CONCAT(
    'CH-',
    YEAR(CreatedAt),
    '-',
    RIGHT('000000' + CAST(OrderID AS VARCHAR(6)), 6)
)
WHERE TrackingID IS NULL;

CREATE UNIQUE INDEX UX_Orders_TrackingID
ON Orders(TrackingID)
WHERE TrackingID IS NOT NULL;


SELECT OrderID, TrackingID, CustomerName, TotalAmount
FROM Orders;

USE OnlineFoodSystem;

IF COL_LENGTH('dbo.Orders', 'PaymentMethod') IS NULL
BEGIN
    ALTER TABLE dbo.Orders
    ADD PaymentMethod NVARCHAR(30) NOT NULL
        CONSTRAINT DF_Orders_PaymentMethod
        DEFAULT 'Cash on Delivery';
END;

IF COL_LENGTH('dbo.Orders', 'PaymentStatus') IS NULL
BEGIN
    ALTER TABLE dbo.Orders
    ADD PaymentStatus NVARCHAR(20) NOT NULL
        CONSTRAINT DF_Orders_PaymentStatus
        DEFAULT 'Pending';
END;

IF COL_LENGTH('dbo.Orders', 'PaymentReference') IS NULL
BEGIN
    ALTER TABLE dbo.Orders
    ADD PaymentReference NVARCHAR(100) NULL;
END;

IF COL_LENGTH('dbo.Orders', 'ReadyAt') IS NULL
BEGIN
    ALTER TABLE dbo.Orders
    ADD ReadyAt DATETIME2 NULL;
END;

SELECT COLUMN_NAME, DATA_TYPE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'Orders'
ORDER BY ORDINAL_POSITION;


USE OnlineFoodSystem;
GO

-- Run this script once before starting the updated server.
-- It adds the order type and discount details required by the new checkout.
IF COL_LENGTH('dbo.Orders', 'OrderType') IS NULL
    ALTER TABLE dbo.Orders ADD OrderType NVARCHAR(20) NOT NULL
        CONSTRAINT DF_Orders_OrderType DEFAULT 'Delivery';
GO

IF COL_LENGTH('dbo.Orders', 'SubtotalAmount') IS NULL
    ALTER TABLE dbo.Orders ADD SubtotalAmount DECIMAL(10,2) NOT NULL
        CONSTRAINT DF_Orders_SubtotalAmount DEFAULT 0;
GO

IF COL_LENGTH('dbo.Orders', 'DiscountAmount') IS NULL
    ALTER TABLE dbo.Orders ADD DiscountAmount DECIMAL(10,2) NOT NULL
        CONSTRAINT DF_Orders_DiscountAmount DEFAULT 0;
GO

-- Backfill subtotal for existing orders (old orders had no recorded discount).
UPDATE dbo.Orders
SET SubtotalAmount = TotalAmount
WHERE SubtotalAmount = 0 AND TotalAmount > 0;
GO

USE OnlineFoodSystem;
GO

INSERT INTO Products
(CategoryID, ProductName, Description, Price, ImageURL, Available)
SELECT v.CategoryID, v.ProductName, v.Description, v.Price, '', 1
FROM (VALUES

-- BURGERS (CategoryID = 1)
(1, 'BBQ Chicken Burger', 'Grilled chicken with BBQ sauce', 700),
(1, 'Zinger Burger', 'Crispy chicken with special sauce', 550),
(1, 'Mushroom Burger', 'Beef burger with creamy mushroom sauce', 780),
(1, 'Spicy Beef Burger', 'Spicy beef patty with fresh vegetables', 720),
(1, 'Grilled Chicken Burger', 'Grilled chicken with cheese', 680),
(1, 'Jalapeno Burger', 'Beef burger with spicy jalapenos', 750),
(1, 'Crispy Cheese Burger', 'Crispy chicken with extra cheese', 650),
(1, 'Mexican Burger', 'Mexican-style burger with spicy sauce', 800),
(1, 'Tower Burger', 'Double chicken layers with cheese', 900),

-- PIZZA (CategoryID = 2)
(2, 'Fajita Pizza', 'Chicken fajita with mozzarella cheese', 1300),
(2, 'Malai Boti Pizza', 'Creamy malai boti chicken pizza', 1400),
(2, 'BBQ Chicken Pizza', 'BBQ chicken with special sauce', 1350),
(2, 'Cheese Lover Pizza', 'Loaded with mozzarella cheese', 1500),
(2, 'Vegetable Pizza', 'Fresh vegetables and cheese', 1100),
(2, 'Creamy Tikka Pizza', 'Creamy chicken tikka pizza', 1450),
(2, 'Peri Peri Pizza', 'Spicy peri peri chicken pizza', 1400),
(2, 'Supreme Pizza', 'Chicken, vegetables and extra cheese', 1550),
(2, 'Margherita Pizza', 'Classic cheese and tomato pizza', 1000),
(2, 'Special Crown Pizza', 'Special chicken pizza with cheese crust', 1700),

-- SIDES (CategoryID = 3)
(3, 'French Fries', 'Golden crispy French fries', 300),
(3, 'Cheese Fries', 'French fries topped with cheese', 450),
(3, 'Garlic Bread', 'Fresh bread with garlic butter', 350),
(3, 'Chicken Wings', 'Crispy spicy chicken wings', 600),
(3, 'Mozzarella Sticks', 'Fried mozzarella cheese sticks', 500),
(3, 'Onion Rings', 'Crispy fried onion rings', 350),
(3, 'Chicken Popcorn', 'Bite-sized crispy chicken pieces', 480),
(3, 'Coleslaw', 'Fresh creamy cabbage salad', 250),

-- DRINKS (CategoryID = 4)
(4, 'Pepsi', 'Chilled Pepsi', 150),
(4, 'Coca Cola', 'Chilled Coca Cola', 150),
(4, 'Sprite', 'Chilled Sprite', 150),
(4, 'Fresh Lime', 'Fresh lime drink', 200),
(4, 'Mango Shake', 'Fresh mango milkshake', 350),
(4, 'Chocolate Shake', 'Creamy chocolate milkshake', 400),
(4, 'Strawberry Shake', 'Fresh strawberry milkshake', 400),
(4, 'Mineral Water', 'Bottled drinking water', 100),
(4, 'Orange Juice', 'Fresh orange juice', 250)

) AS v(CategoryID, ProductName, Description, Price)
WHERE NOT EXISTS (
    SELECT 1
    FROM Products p
    WHERE p.CategoryID = v.CategoryID
      AND p.ProductName = v.ProductName
);
GO

SELECT
    c.CategoryName,
    COUNT(p.ProductID) AS TotalProducts
FROM Categories c
LEFT JOIN Products p
    ON c.CategoryID = p.CategoryID
GROUP BY c.CategoryName
ORDER BY c.CategoryName;