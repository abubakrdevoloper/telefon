/**
 * Teleshop - Telegram Bot Order Configuration
 *
 * 1. VERCEL DEPLOY (TAVSIYA ETILADI / RECOMMENDED):
 *    Vercel Dashboard -> Project Settings -> Environment Variables bo'limiga
 *    quyidagi ikkita o'zgaruvchini qo'shing:
 *      BOT_TOKEN = 123456789:ABCdef...
 *      CHAT_ID   = 987654321
 *    Bunday holda `useVercelApi: true` bo'lib qoladi va token GitHub'da ko'rinmaydi!
 *
 * 2. LOKAL YOKI ODDIY STATIC HOSTING UCHUN (IXTIYORIY TEST):
 *    Agar saytni Vercel Serverless Function'siz ochsangiz, quyidagi
 *    `directBotToken` va `directChatId` maydonlariga qiymat yozishingiz mumkin.
 *    ESLATMA: Ochiq GitHub repository'ga haqiqiy tokenni yuklamang!
 */
window.TELESHOP_CONFIG = {
  useVercelApi: true,
  apiEndpoint: '/api/order',

  // Faqat lokal test uchun (public GitHub repo'ga haqiqiy token qo'ymang!):
  directBotToken: '',
  directChatId: ''
};
