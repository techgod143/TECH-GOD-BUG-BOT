// ===== TECH GOD BOT CONFIG =====
// Put your number here (with country code, without +)
// Example: "919876543210"
global.owner = process.env.OWNER_NUMBER || "91XXXXXXXXXX";
global.botName = process.env.BOT_NAME || "TECH GOD BOT";
global.prefix = process.env.PREFIX || ".";
// Bot number for the pairing code (without +). Leave empty to use QR login.
global.phoneNumber = process.env.PHONE_NUMBER || "";
