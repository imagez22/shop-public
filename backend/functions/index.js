// Entry point — initialises shared resources then re-exports all functions.
// Each domain lives in its own file under lib/:
//   lib/payments.js   — Paystack init, verify, createSecureOrder
//   lib/orders.js     — onOrderCreated (purchaseCount + confirmation email)
//   lib/notifications.js — onOrderStatusChanged (push), onProductWritten (search tokens)
//   lib/hirePurchase.js  — verifyAndActivateHirePurchase, chargeHirePurchaseInstallments (scheduler)
//   lib/ai.js         — aiChat HTTP function
//   lib/config.js     — shared admin/db/params init (required by all modules above)

require("./lib/config"); // runs initializeApp + setGlobalOptions exactly once

const payments = require("./lib/payments");
const orders = require("./lib/orders");
const notifications = require("./lib/notifications");
const hirePurchase = require("./lib/hirePurchase");
const ai = require("./lib/ai");
const adminManagement = require("./lib/adminManagement");

// Payments
exports.initializePaystackSecure = payments.initializePaystackSecure;
exports.createSecureOrder = payments.createSecureOrder;
exports.initializePaystack = payments.initializePaystack;
exports.verifyPaystackTransaction = payments.verifyPaystackTransaction;

// Orders
exports.onOrderCreated = orders.onOrderCreated;

// Notifications
exports.onOrderStatusChanged = notifications.onOrderStatusChanged;
exports.onProductWritten = notifications.onProductWritten;

// Hire Purchase
exports.verifyAndActivateHirePurchase = hirePurchase.verifyAndActivateHirePurchase;
exports.chargeHirePurchaseInstallments = hirePurchase.chargeHirePurchaseInstallments;

// AI
exports.aiChat = ai.aiChat;

// Admin management
exports.setAdminRole = adminManagement.setAdminRole;

// Pre-orders
const preorders = require("./lib/preorders");
exports.onPreOrderCreated = preorders.onPreOrderCreated;
exports.onProductInStock = preorders.onProductInStock;
