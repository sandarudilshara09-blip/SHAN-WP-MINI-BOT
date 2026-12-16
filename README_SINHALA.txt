SHAN WP BOT - BACKEND + WEBSITE

මෙම ZIP එකේ backend සහ frontend files දෙකම ඇත.

1) BACKEND deploy කිරීම (Render)
- GitHub repository එකකට මේ folder එක upload කරන්න.
- Render.com → New → Web Service → repository එක තෝරන්න.
- Build Command: npm install
- Start Command: npm start
- Environment Variables:
  PREFIX = .
  OWNER_NUMBER = ඔබගේ country-code සමඟ අංකය
  FRONTEND_ORIGIN = ඔබගේ GitHub Pages URL එක (උදා: https://name.github.io)
- Deploy අවසන් වූ පසු https://YOUR-BACKEND.onrender.com/health open කර {"ok":true} වැනි JSON එකක් බලන්න.

2) FRONTEND සම්බන්ධ කිරීම
- public/config.js file එකේ YOUR-BACKEND වෙනුවට Render backend URL එක දාන්න.
- public/index.html සහ public/config.js දෙක GitHub Pages repository එකට copy කරන්න.
- GitHub Pages site එක reload කරන්න.

3) WhatsApp Pair කිරීම
- Website එකේ ඔබගේම WhatsApp අංකය country code සමඟ දාන්න.
- Generate Pairing Code ඔබන්න.
- WhatsApp → Linked devices → Link a device → Link with phone number instead.
- Website එකේ code එක WhatsApp තුළ ඇතුළත් කරන්න.

COMMANDS
.menu .help .alive .ping .owner .info .time .date
.echo .upper .lower .reverse .count .choose .roll .flip .8ball .quote
.groupinfo .admins .tagall .song .play .video .image .sticker

වැදගත් ආරක්ෂක කරුණු
- auth_info folder එක WhatsApp login session එකයි. එය private තබන්න; GitHub වෙත upload නොකරන්න.
- .env හෝ pairing code කිසිවෙකුට share නොකරන්න.
- Render free service එක idle වුණාම sleep විය හැකි අතර filesystem එක restart/deploy වීමේදී මැකිය හැක. එවිට WhatsApp නැවත pair කිරීමට සිදුවිය හැක. දිගටම session තබාගැනීමට persistent disk සහිත hosting අවශ්‍ය විය හැක.
- Baileys යනු unofficial WhatsApp Web client එකකි; WhatsApp වෙනස්කම් නිසා වැඩ නවතින්න පුළුවන්. WhatsApp Terms අනුගමනය කරන්න.
- .song/.play/.video/.image සඳහා media provider තවම සම්බන්ධ කර නැත; ඒවා search placeholder පමණි. .sticker සඳහා image processing module අවශ්‍යයි.
- Status reactions සහ view-once privacy bypass මෙහි ඇතුළත් නැත.
