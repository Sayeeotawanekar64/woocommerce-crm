
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// =====================================
// WooCommerce Configuration
// =====================================

const STORE_URL = process.env.WC_STORE_URL;
const CONSUMER_KEY = process.env.WC_CONSUMER_KEY;
const CONSUMER_SECRET = process.env.WC_CONSUMER_SECRET;

const PORT = process.env.PORT || 5000;

// Check configuration
if (!STORE_URL || !CONSUMER_KEY || !CONSUMER_SECRET) {
    console.error("WooCommerce configuration is missing in .env");
    process.exit(1);
}

// =====================================
// WooCommerce API Request Function
// =====================================

async function wooCommerceRequest(endpoint) {
    try {
        const url = new URL(
            `/wp-json/wc/v3/${endpoint}`,
            STORE_URL
        );

        // WooCommerce API authentication
        url.searchParams.set("consumer_key", CONSUMER_KEY);
        url.searchParams.set("consumer_secret", CONSUMER_SECRET);

        const response = await fetch(url.toString(), {
            method: "GET",
            headers: {
                Accept: "application/json"
            }
        });

        const responseText = await response.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            throw new Error("Invalid response received from WooCommerce");
        }

        if (!response.ok) {
            const error = new Error(
                data.message || "WooCommerce API request failed"
            );

            error.status = response.status;
            error.code = data.code || "woocommerce_api_error";

            throw error;
        }

        return data;

    } catch (error) {
        console.error("WooCommerce API Error:", error.message);
        throw error;
    }
}

// =====================================
// Home Route
// =====================================

app.get("/", (req, res) => {
    res.send("WooCommerce CRM Backend is Running!");
});

// =====================================
// Test WooCommerce Connection
// =====================================

app.get("/api/test", async (req, res) => {
    try {
        const products = await wooCommerceRequest(
            "products?per_page=5"
        );

        res.json({
            success: true,
            message: "WooCommerce connected successfully!",
            totalProducts: products.length,
            products: products
        });

    } catch (error) {
        res.status(error.status || 500).json({
            success: false,
            message: error.message,
            errorCode: error.code || "server_error"
        });
    }
});

// =====================================
// Get All Products
// =====================================

app.get("/api/products", async (req, res) => {
    try {
        const products = await wooCommerceRequest(
            "products?per_page=100"
        );

        res.json({
            success: true,
            totalProducts: products.length,
            products: products
        });

    } catch (error) {
        res.status(error.status || 500).json({
            success: false,
            message: error.message,
            errorCode: error.code || "server_error"
        });
    }
});

// =====================================
// Get All Customers
// =====================================

app.get("/api/customers", async (req, res) => {
    try {
        const customers = await wooCommerceRequest(
            "customers?per_page=100"
        );

        res.json({
            success: true,
            totalCustomers: customers.length,
            customers: customers
        });

    } catch (error) {
        res.status(error.status || 500).json({
            success: false,
            message: error.message,
            errorCode: error.code || "server_error"
        });
    }
});

// =====================================
// Get All Orders
// =====================================

app.get("/api/orders", async (req, res) => {
    try {
        const orders = await wooCommerceRequest(
            "orders?per_page=100"
        );

        res.json({
            success: true,
            totalOrders: orders.length,
            orders: orders
        });

    } catch (error) {
        res.status(error.status || 500).json({
            success: false,
            message: error.message,
            errorCode: error.code || "server_error"
        });
    }
});

// =====================================
// Start Server
// =====================================

app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("WooCommerce CRM Backend Started");
    console.log("--------------------------------");
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Store: ${STORE_URL}`);
    console.log("WooCommerce API: Connected configuration loaded");
});
