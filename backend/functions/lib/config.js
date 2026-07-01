const admin = require("firebase-admin");
const { defineString } = require("firebase-functions/params");
const { setGlobalOptions } = require("firebase-functions");
const logger = require("firebase-functions/logger");

admin.initializeApp();
const db = admin.firestore();
setGlobalOptions({ maxInstances: 10 });

const PAYSTACK_SECRET_KEY = defineString("PAYSTACK_SECRET_KEY");
const ANTHROPIC_API_KEY = defineString("ANTHROPIC_API_KEY");
const GMAIL_USER = defineString("GMAIL_USER", { default: "" });
const GMAIL_APP_PASSWORD = defineString("GMAIL_APP_PASSWORD", { default: "" });

module.exports = { admin, db, logger, PAYSTACK_SECRET_KEY, ANTHROPIC_API_KEY, GMAIL_USER, GMAIL_APP_PASSWORD };
