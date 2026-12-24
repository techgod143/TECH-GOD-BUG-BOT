// ===== TECH GOD BOT CONFIG =====
// Apna number yahan daalo (country code ke saath, bina + ke)
// Example: "919876543210"
global.owner = process.env.OWNER_NUMBER || "91XXXXXXXXXX";
global.botName = process.env.BOT_NAME || "TECH GOD BOT";
global.prefix = process.env.PREFIX || ".";
// Pairing code ke liye bot wala number (bina + ke). Khali chhoda to QR aayega.
global.phoneNumber = process.env.PHONE_NUMBER || "";
