#!/bin/bash
# DWENS — Set Gmail SMTP secrets for order confirmation emails
# Run this once from the shop/backend/ directory.
#
# Prerequisites:
#   1. A Gmail account (or Google Workspace account)
#   2. 2-Step Verification enabled on that Gmail
#   3. An App Password generated at: https://myaccount.google.com/apppasswords
#      (Account → Security → 2-Step Verification → App passwords)
#      Choose "Mail" as app, "Other" as device → name it "DWENS Orders"

set -e

echo "DWENS Gmail Secrets Setup"
echo "=========================="
echo ""
echo "You need a Gmail App Password (NOT your regular Gmail password)."
echo "Generate one at: https://myaccount.google.com/apppasswords"
echo ""

read -p "Enter your Gmail address (e.g. orders@gmail.com): " GMAIL_USER
echo "$GMAIL_USER" | firebase functions:secrets:set GMAIL_USER

echo ""
read -s -p "Enter your Gmail App Password (input hidden): " GMAIL_PASS
echo ""
echo "$GMAIL_PASS" | firebase functions:secrets:set GMAIL_APP_PASSWORD

echo ""
echo "✅  Secrets set. Deploy functions to apply:"
echo "   firebase deploy --only functions"
