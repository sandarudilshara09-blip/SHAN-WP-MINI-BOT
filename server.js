// SHAN WP BOT - Backend server
// Use only with an account you own or are authorized to link.
// Baileys is an unofficial WhatsApp Web client; platform changes may break it.
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const pino = require('pino');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys');
const { handleCommand } = require('./commands');

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
const allowedOrigins = (process.env.FRONTEND_ORIGIN || '').split(',').map(x => x.trim()).filter(Boolean);
app.use(cors({ origin(origin, cb) {
  if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return cb(null, true);
  return cb(new Error('Origin not allowed'));
}}));
app.use(express.json({ limit: '20kb' }));
const PORT = Number(process.env.PORT || 3000);
const PREFIX = process.env.PREFIX || '.';
const OWNER_NUMBER = process.env.OWNER_NUMBER || '';
const AUTH_DIR = process.env.AUTH_DIR || path.join(__dirname, 'auth_info');
const pairLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Too many pairing attempts. Please wait 15 minutes.' } });
let sock = null;
let connected = false;
let starting = null;
let latestQr = null;
let lastPairAt = 0;
let pairingBusy = false;
let isRegistered = false;

async function startWhatsApp() {
  if (starting) return starting;
  starting = (async () => {
    fs.mkdirSync(AUTH_DIR, { recursive: true });
    const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
    isRegistered = Boolean(state.creds?.registered);
    const { version } = await fetchLatestBaileysVersion();
    sock = makeWASocket({ version, auth: state, logger: pino({ level: 'silent' }),
      printQRInTerminal: false, browser: ['SHAN WP BOT', 'Chrome', '1.0.0'] });
    sock.ev.on('creds.update', async (update) => { if (update.registered !== undefined) isRegistered = Boolean(update.registered); await saveCreds(update); });
    sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
      if (qr) { latestQr = await QRCode.toDataURL(qr).catch(() => null); }
      if (connection === 'open') { connected = true; latestQr = null; console.log('SHAN WP BOT connected.'); }
      if (connection === 'close') {
        connected = false;
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        if (statusCode !== DisconnectReason.loggedOut) {
          sock = null;
          setTimeout(() => startWhatsApp().catch(err => console.error('Reconnect failed:', err.message)), 4000);
        } else {
          console.log('WhatsApp logged out. Remove auth_info only if you intend to pair again.');
        }
      }
    });
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;
      for (const msg of messages) {
        if (!msg.message || msg.key.fromMe) continue;
        try { await handleCommand(sock, msg, { prefix: PREFIX, ownerName: 'SHAN', ownerNumber: OWNER_NUMBER }); }
        catch (err) { console.error('Command error:', err.message); }
      }
    });
    return sock;
  })();
  try { return await starting; } finally { starting = null; }
}

app.get('/health', (_req, res) => res.json({ ok: true, service: 'SHAN WP BOT backend' }));
app.get('/api/status', (_req, res) => res.json({ connected, qr: latestQr }));
app.post('/api/pair', pairLimiter, async (req, res) => {
  if (pairingBusy) return res.status(409).json({ error: 'A pairing request is already running. Please wait.' });
  if (connected) return res.status(409).json({ error: 'A WhatsApp account is already connected.' });
  if (Date.now() - lastPairAt < 60_000) return res.status(429).json({ error: 'Please wait one minute before requesting another code.' });
  const phone = String(req.body?.phone || '').replace(/\D/g, '');
  if (!/^\d{8,15}$/.test(phone)) return res.status(400).json({ error: 'Enter a valid phone number with country code, digits only.' });
  pairingBusy = true; lastPairAt = Date.now();
  try {
    const wa = await startWhatsApp();
    if (isRegistered) return res.status(409).json({ error: 'This server already has a linked WhatsApp session.' });
    const pairingCode = await wa.requestPairingCode(phone);
    return res.json({ pairingCode });
  } catch (err) {
    console.error('Pairing error:', err);
    return res.status(500).json({ error: 'Could not create a pairing code. Check backend logs and try again.' });
  } finally { pairingBusy = false; }
});
app.use((err, _req, res, _next) => {
  console.error('Request error:', err.message);
  if (res.headersSent) return;
  res.status(500).json({ error: 'Backend request failed. Check FRONTEND_ORIGIN and server settings.' });
});
app.listen(PORT, () => console.log(`SHAN WP BOT backend listening on ${PORT}`));
