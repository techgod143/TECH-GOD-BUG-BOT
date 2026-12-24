require("./config");
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} = require("@whiskeysockets/baileys");
const pino = require("pino");
const readline = require("readline");

const startTime = Date.now();

function runtime() {
  const s = Math.floor((Date.now() - startTime) / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}h ${m}m ${sec}s`;
}

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(question, (ans) => { rl.close(); resolve(ans.trim()); }));
}

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./session");
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: pino({ level: "silent" }),
    printQRInTerminal: !global.phoneNumber,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "silent" })),
    },
    browser: ["Tech God Bot", "Chrome", "1.0.0"],
  });

  // Pairing code login (PHONE_NUMBER set ho to)
  if (!sock.authState.creds.registered) {
    let number = global.phoneNumber;
    if (!number && process.stdin.isTTY) {
      number = await ask("Bot wala WhatsApp number daalo (country code ke saath, bina + ke): ");
    }
    if (number) {
      number = number.replace(/[^0-9]/g, "");
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(number);
          console.log("\n==============================");
          console.log("  PAIRING CODE:", code);
          console.log("  WhatsApp > Linked Devices > Link with phone number");
          console.log("==============================\n");
        } catch (e) {
          console.log("Pairing code error:", e.message);
        }
      }, 3000);
    }
  }

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === "close") {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      console.log("Connection band hua. Reconnect:", shouldReconnect);
      if (shouldReconnect) startBot();
      else console.log("Logout ho gaya. session folder delete karke dobara chalao.");
    } else if (connection === "open") {
      console.log(`\n✅ ${global.botName} ONLINE hai!`);
      console.log(`Prefix: ${global.prefix}  |  Menu ke liye ${global.prefix}menu bhejo\n`);
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    try {
      const msg = messages[0];
      if (!msg.message || msg.key.fromMe) return;
      const from = msg.key.remoteJid;
      const sender = msg.key.participant || from;
      const body =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        msg.message.imageMessage?.caption ||
        msg.message.videoMessage?.caption ||
        "";
      if (!body.startsWith(global.prefix)) return;

      const command = body.slice(global.prefix.length).trim().split(/\s+/)[0].toLowerCase();
      const reply = (text) => sock.sendMessage(from, { text }, { quoted: msg });

      switch (command) {
        case "menu":
        case "help":
          await reply(
            `╭━━〔 *${global.botName}* 〕━━⬣\n` +
            `┃ 👑 Owner: Tech God\n` +
            `┃ ⏱️ Runtime: ${runtime()}\n` +
            `┃ 🔣 Prefix: ${global.prefix}\n` +
            `╰━━━━━━━━━━━━━━━━⬣\n\n` +
            `╭━━〔 *COMMANDS* 〕━━⬣\n` +
            `┃ ${global.prefix}menu\n` +
            `┃ ${global.prefix}ping\n` +
            `┃ ${global.prefix}alive\n` +
            `┃ ${global.prefix}runtime\n` +
            `┃ ${global.prefix}owner\n` +
            `┃ ${global.prefix}repo\n` +
            `╰━━━━━━━━━━━━━━━━⬣\n\n` +
            `💙 Code • Music • Dosti`
          );
          break;
        case "ping":
          await reply(`🏓 Pong! Bot chal raha hai.\n⏱️ Runtime: ${runtime()}`);
          break;
        case "alive":
          await reply(`✅ *${global.botName}* online hai bhai!\n⏱️ Runtime: ${runtime()}`);
          break;
        case "runtime":
          await reply(`⏱️ Bot runtime: *${runtime()}*`);
          break;
        case "owner":
          await reply(`👑 *Owner:* Tech God\n📱 wa.me/${global.owner}\n▶️ youtube.com/@techgod143`);
          break;
        case "repo":
          await reply(`📂 *Repo:* https://github.com/techgod143/TECH-GOD-BUG-BOT\n⭐ Star karna mat bhoolna!`);
          break;
        default:
          break;
      }
    } catch (e) {
      console.log("Message error:", e.message);
    }
  });
}

startBot().catch((e) => console.log("Start error:", e));
