# Teleshop — Zamonaviy Web-Do‘kon

Toza **HTML5**, **CSS3** va **Vanilla JavaScript** asosida yaratilgan zamonaviy **Teleshop** web-do‘koni:
- **305+ ta original smartfon modeli** (12 ta global brend, tekshirilgan `https://` rasmlar va avtomatik SVG fallback)
- **20 ta kitob va smart gadjetlar** (qisqacha tavsifi va real vaqtdagi `+` / `-` miqdor boshqaruvi)
- **3 tilda to‘liq interfeys** (`O‘zbekcha`, `English`, `Русский`)
- **Dark / Light** rejim (`localStorage` bilan saqlanadi)
- **Registratsiya / Profil** (`localStorage` + checkout avtomatik to‘ldirish + Logout)
- **Teleshop AI Yordamchisi** (byudjet tahlili, taqqoslash, kamera/o‘yin/kitob tavsiyalari, chat tarixi)
- **Vercel Serverless Function (`/api/order`)** orqali **Telegram Bot** ga zakaz yuborish

---

## Telegram Bot (`BOT_TOKEN` va `CHAT_ID`) ni sozlash

### 1-usul: Vercel’da deploy qilganda (Tavsiya etiladi — xavfsiz!)
Bot tokeningiz GitHub’da oshkor bo‘lmasligi uchun loyihada `/api/order.js` serverless funksiyasi mavjud.
1. Telegram’da `@BotFather` orqali yangi bot oching va `BOT_TOKEN` ni oling.
2. O‘z `CHAT_ID` ingizni `@userinfobot` (yoki `@getmyid_bot`) orqali bilib oling (guruh uchun botni guruhga admin qilib qo‘shing).
3. **Vercel Dashboard -> Project -> Settings -> Environment Variables** bo‘limiga kiring va ikkita o‘zgaruvchi qo‘shing:
   - `BOT_TOKEN` = `123456789:ABCdef...`
   - `CHAT_ID` = `987654321`
4. **Deployments -> Redeploy** qiling. Endi saytdagi har bir buyurtma avtomatik `/api/order` orqali Telegram botga boradi!

### 2-usul: Lokal brauzerda tezkor test qilish
- Saytning pastki qismidagi **Telegram Bot Sozlash** tugmasini bosing va vaqtincha `BOT_TOKEN` hamda `CHAT_ID` ni kiriting (faqat o‘z brauzeringizdagi `localStorage` da saqlanadi).
- Yoki `config.js` faylidagi `directBotToken` va `directChatId` maydonlariga yozing *(lekin public GitHub repo’ga push qilishdan oldin tozalab qo‘ying)*.

---

## GitHub va Vercel’ga Deploy Qilish

```bash
git init
git add .
git commit -m "feat: initial Teleshop web store"
git branch -M main
git remote add origin https://github.com/USERNAME/teleshop.git
git push -u origin main
```

1. [vercel.com](https://vercel.com) ga kiring -> **Add New Project**.
2. GitHub’dagi `teleshop` repository’ni tanlang (**Framework Preset: Other**).
3. **Environment Variables** qismida `BOT_TOKEN` va `CHAT_ID` ni kiriting.
4. **Deploy** tugmasini bosing — tayyor!
