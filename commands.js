// SHAN WP BOT - command pack
// CommonJS module. Integrate handleCommand(sock, msg, config) in your WhatsApp message listener.
// This module intentionally does not download private/one-view media or bypass platform protections.

const PREFIX = '.';

function getText(msg) {
  const m = msg.message || {};
  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    m.documentMessage?.caption ||
    ''
  ).trim();
}

function getSender(msg) {
  return msg.key?.participant || msg.key?.remoteJid || '';
}

function getGroup(msg) {
  return (msg.key?.remoteJid || '').endsWith('@g.us');
}

function menuText() {
  return `
╭━━━〔 🔴 SHAN WP BOT 〕━━━╮
┃  Status : ONLINE
┃  Prefix : .
┃  Version: 1.0
╰━━━━━━━━━━━━━━━━━━━━━━╯

┏━━〔 GENERAL 〕
┃ .menu       - Show command menu
┃ .help       - Help and commands
┃ .alive      - Check bot status
┃ .ping       - Check response speed
┃ .owner      - Bot owner
┃ .info       - Bot information
┃ .time       - Current server time
┃ .date       - Current date
┗━━━━━━━━━━━━━━━━━━━━

┏━━〔 TEXT TOOLS 〕
┃ .echo <text>     - Repeat text
┃ .upper <text>    - Uppercase text
┃ .lower <text>    - Lowercase text
┃ .reverse <text>  - Reverse text
┃ .count <text>    - Count characters/words
┃ .choose a|b      - Choose an option
┗━━━━━━━━━━━━━━━━━━━━

┏━━〔 FUN 〕
┃ .roll            - Roll a dice
┃ .flip            - Flip a coin
┃ .8ball <question> - Ask the magic 8-ball
┃ .quote           - Random positive quote
┗━━━━━━━━━━━━━━━━━━━━

┏━━〔 GROUP TOOLS 〕
┃ .groupinfo       - Show group details
┃ .admins          - List group admins
┃ .tagall          - Mention group members (admins only)
┗━━━━━━━━━━━━━━━━━━━━

┏━━〔 MEDIA & LINKS 〕
┃ .sticker         - Sticker feature (backend module required)
┃ .song <title>    - Search authorized music sources
┃ .play <title>    - Search authorized audio sources
┃ .video <title>   - Search permitted video sources
┃ .image <query>   - Search permitted image sources
┗━━━━━━━━━━━━━━━━━━━━

┏━━〔 OWNER 〕
┃ .setprefix <x>   - Change prefix (config required)
┃ .broadcast <text> - Owner-only announcement
┗━━━━━━━━━━━━━━━━━━━━

⚡ Powered by SHAN WP BOT
`.trim();
}

const replies = [
  'Yes.', 'No.', 'Maybe.', 'Ask again later.',
  'It is possible.', 'Focus on the facts and try again.'
];
const quotes = [
  'Small steps every day lead to big results.',
  'Build, test, learn, and improve.',
  'Consistency beats occasional intensity.'
];

async function handleCommand(sock, msg, config = {}) {
  const text = getText(msg);
  const prefix = config.prefix || PREFIX;
  if (!text.startsWith(prefix)) return false;

  const [rawCommand, ...args] = text.slice(prefix.length).trim().split(/\s+/);
  const command = (rawCommand || '').toLowerCase();
  const input = args.join(' ');
  const chat = msg.key.remoteJid;
  const sender = getSender(msg);
  const reply = (body, extra = {}) =>
    sock.sendMessage(chat, { text: body, ...extra }, { quoted: msg });

  switch (command) {
    case 'menu':
    case 'help':
      await reply(menuText());
      return true;

    case 'alive':
      await reply('🔴 SHAN WP BOT is online and ready.');
      return true;

    case 'ping':
      await reply('🏓 Pong! Bot is responding.');
      return true;

    case 'owner':
      await reply(`👑 Bot owner: ${config.ownerName || 'SHAN'}\nContact: ${config.ownerNumber || 'Set OWNER_NUMBER in config'}`);
      return true;

    case 'info':
      await reply('🔴 SHAN WP BOT\nVersion: 1.0\nPrefix: ' + prefix + '\nPlatform: WhatsApp');
      return true;

    case 'time':
      await reply('🕒 Server time: ' + new Date().toLocaleTimeString());
      return true;

    case 'date':
      await reply('📅 Date: ' + new Date().toLocaleDateString());
      return true;

    case 'echo':
      await reply(input || 'Usage: .echo your text');
      return true;

    case 'upper':
      await reply(input ? input.toUpperCase() : 'Usage: .upper your text');
      return true;

    case 'lower':
      await reply(input ? input.toLowerCase() : 'Usage: .lower your text');
      return true;

    case 'reverse':
      await reply(input ? [...input].reverse().join('') : 'Usage: .reverse your text');
      return true;

    case 'count':
      await reply(input
        ? `🔢 Characters: ${[...input].length}\nWords: ${input.trim().split(/\s+/).length}`
        : 'Usage: .count your text');
      return true;

    case 'choose': {
      const choices = input.split('|').map(x => x.trim()).filter(Boolean);
      await reply(choices.length >= 2
        ? '🎯 I choose: ' + choices[Math.floor(Math.random() * choices.length)]
        : 'Usage: .choose tea | coffee');
      return true;
    }

    case 'roll':
      await reply('🎲 You rolled: ' + (1 + Math.floor(Math.random() * 6)));
      return true;

    case 'flip':
      await reply('🪙 ' + (Math.random() < 0.5 ? 'Heads' : 'Tails'));
      return true;

    case '8ball':
    case '8-ball':
      await reply(input
        ? '🎱 ' + replies[Math.floor(Math.random() * replies.length)]
        : 'Usage: .8ball Will I succeed?');
      return true;

    case 'quote':
      await reply('💬 ' + quotes[Math.floor(Math.random() * quotes.length)]);
      return true;

    case 'groupinfo': {
      if (!getGroup(msg)) {
        await reply('This command works in groups only.');
        return true;
      }
      const meta = await sock.groupMetadata(chat);
      await reply(`👥 GROUP INFO\nName: ${meta.subject}\nMembers: ${meta.participants.length}\nGroup ID: ${chat}`);
      return true;
    }

    case 'admins': {
      if (!getGroup(msg)) {
        await reply('This command works in groups only.');
        return true;
      }
      const meta = await sock.groupMetadata(chat);
      const admins = meta.participants.filter(p => p.admin).map(p => '• @' + p.id.split('@')[0]);
      await sock.sendMessage(chat, {
        text: admins.length ? '👑 GROUP ADMINS\n' + admins.join('\n') : 'No admins found.',
        mentions: meta.participants.filter(p => p.admin).map(p => p.id)
      }, { quoted: msg });
      return true;
    }

    case 'tagall': {
      if (!getGroup(msg)) {
        await reply('This command works in groups only.');
        return true;
      }
      const meta = await sock.groupMetadata(chat);
      const botJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net';
      const botPart = meta.participants.find(p => p.id === botJid);
      const senderPart = meta.participants.find(p => p.id === sender);
      if (!botPart?.admin || !senderPart?.admin) {
        await reply('Only a group admin can use .tagall, and the bot must also be an admin.');
        return true;
      }
      const mentions = meta.participants.map(p => p.id);
      const lines = mentions.map(jid => '• @' + jid.split('@')[0]).join('\n');
      await sock.sendMessage(chat, {
        text: (input ? input + '\n\n' : '📢 Attention everyone!\n\n') + lines,
        mentions
      }, { quoted: msg });
      return true;
    }

    case 'song':
    case 'play':
    case 'video':
    case 'image':
      await reply(input
        ? `🔎 Search request received: ${input}\n\nA permitted media-search provider must be configured on the bot server before a downloadable file can be returned.`
        : `Usage: ${prefix}${command} song or title`);
      return true;

    case 'sticker':
      await reply('Sticker conversion needs an image/video processing module. This command is listed but not enabled in this starter pack.');
      return true;

    case 'setprefix':
    case 'broadcast':
      await reply('Owner tools are not enabled in this starter command pack. Configure owner authentication before enabling them.');
      return true;

    default:
      await reply(`❓ Unknown command: ${prefix}${command}\nType ${prefix}menu to see available commands.`);
      return true;
  }
}

module.exports = { handleCommand, menuText };
