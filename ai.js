/**
 * Teleshop AI Assistant Engine
 * Multilingual (UZ / EN / RU) catalog-aware shopping & comparison assistant
 */
window.TeleshopAI = (() => {
  const BRAND_KEYWORDS = {
    apple: ['apple', 'iphone', 'ios', 'ayfon', 'айфон'],
    samsung: ['samsung', 'galaxy', 'самсунг', 'галакси'],
    xiaomi: ['xiaomi', 'redmi', 'poco', 'mi ', 'сяоми', 'редми', 'поко'],
    google: ['google', 'pixel', 'пиксель'],
    oneplus: ['oneplus', 'one plus', 'ванплас'],
    realme: ['realme', 'реалми'],
    huawei: ['huawei', 'pura', 'mate', 'хуавей'],
    honor: ['honor', 'magic', 'хонор'],
    nothing: ['nothing', 'cmf'],
    sony: ['sony', 'xperia', 'сони'],
    vivo: ['vivo', 'iqoo', 'виво'],
    oppo: ['oppo', 'reno', 'find x', 'оппо']
  };

  function normalize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[‘’'`"]/g, "'")
      .trim();
  }

  function extractBudget(q) {
    const match = q.match(/(\d{2,4})\s*(\$|usd|dollar|gacha|dan|under|below|max|до)?/i);
    if (!match) return null;
    const val = parseInt(match[1], 10);
    if (val >= 80 && val <= 3000) return val;
    return null;
  }

  function detectBrands(q) {
    const found = [];
    for (const [brand, words] of Object.entries(BRAND_KEYWORDS)) {
      if (words.some((w) => q.includes(w))) {
        found.push(brand);
      }
    }
    return found;
  }

  function findBestModelMatch(fragment, phones) {
    const tokens = normalize(fragment)
      .replace(/[^a-z0-9+ ]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !['vs', 'va', 'and', 'with', 'bilan', 'и', 'или'].includes(t));

    if (!tokens.length) return null;
    let best = null;
    let bestScore = 0;

    for (const p of phones) {
      const target = normalize(p.name);
      let score = 0;
      for (const tk of tokens) {
        if (target.includes(tk)) score += tk.length >= 3 ? 3 : 1;
      }
      if (target === normalize(fragment)) score += 10;
      if (score > bestScore) {
        bestScore = score;
        best = p;
      }
    }
    return bestScore >= 3 ? best : null;
  }

  function replyText(lang, map) {
    return map[lang] || map.uz;
  }

  function generateResponse(rawQuery, lang, cartItems = []) {
    const q = normalize(rawQuery);
    const phones = window.TELESHOP_PHONES || [];
    const products = window.TELESHOP_PRODUCTS || [];

    if (!q) {
      return {
        text: window.TELESHOP_I18N[lang].aiGreeting,
        items: []
      };
    }

    // 1. Greeting
    if (/^(salom|assalom|hello|hi|hey|привет|здравствуй)/i.test(q) && q.length < 28) {
      return {
        text: replyText(lang, {
          uz: "Salom! Qanday smartfon yoki kitob qidiryapsiz? Byudjetingizni (masalan, **400$ gacha**) yoki qiziqqan yo‘nalishingizni (kamera, o‘yin, flagman, kitob) yozing — darhol eng yaxshi variantlarni chiqarib beraman!",
          en: "Hello! What kind of smartphone or book are you looking for? Tell me your budget (e.g., **under $400**) or priority (camera, gaming, flagship, books) and I'll pick the top options!",
          ru: "Привет! Какой смартфон или книгу вы ищете? Напишите ваш бюджет (например, **до 400$**) или приоритет (камера, игры, флагман, книги) — сразу подберу лучшие варианты!"
        }),
        items: []
      };
    }

    // 2. Order / Checkout / Telegram / Cart status
    if (/(zakaz|buyurtma|yetkaz|qanday ol|how.*order|checkout|telegram|доставк|оформит|заказ|корзин)/i.test(q)) {
      const count = cartItems.reduce((s, i) => s + i.qty, 0);
      const total = cartItems.reduce((s, i) => s + i.qty * i.price, 0);
      const cartNoteUz = count > 0
        ? `\n\n🛒 Hozir savatingizda **${count} ta mahsulot** (jami **$${total.toLocaleString()}**) bor. Yuqoridagi **Savat** tugmasini bosib buyurtmani yakunlashingiz mumkin.`
        : `\n\n🛒 Savatingiz hozircha bo‘sh — yoqqan mahsulotda **Savatga** tugmasini bosing.`;
      const cartNoteEn = count > 0
        ? `\n\n🛒 Your cart currently has **${count} item(s)** totaling **$${total.toLocaleString()}**. Click **Cart** at the top to submit your order.`
        : `\n\n🛒 Your cart is empty right now — tap **Add to Cart** on any item to get started.`;
      const cartNoteRu = count > 0
        ? `\n\n🛒 Сейчас в корзине **${count} товар(ов)** на сумму **$${total.toLocaleString()}**. Нажмите **Корзина** сверху для оформления.`
        : `\n\n🛒 Ваша корзина пока пуста — нажмите **В корзину** на любом товаре.`;

      return {
        text: replyText(lang, {
          uz: "📦 **Teleshop'da buyurtma berish juda oson:**\n1. Katalogdan telefon yoki kitob tanlab **Savatga** qo‘shing (`+`/`-` bilan miqdorni sozlang).\n2. **Savat** tugmasini oching (agar ro‘yxatdan o‘tgan bo‘lsangiz, ism, telefon va manzilingiz avtomatik to‘ldiriladi).\n3. **Telegram botga zakaz yuborish** tugmasini bosing — buyurtmangiz darhol Telegram botga tushadi!" + cartNoteUz,
          en: "📦 **Ordering on Teleshop takes 3 quick steps:**\n1. Pick any phone or book and click **Add to Cart** (adjust quantities with `+`/`-`).\n2. Open the **Cart** drawer (registered users get auto-filled contact & address fields).\n3. Click **Send Order to Telegram Bot** to dispatch your order instantly!" + cartNoteEn,
          ru: "📦 **Оформление заказа в Teleshop — всего 3 шага:**\n1. Выберите смартфон или книгу и нажмите **В корзину** (количество регулируется кнопками `+`/`-`).\n2. Откройте **Корзину** (данные профиля подставятся автоматически).\n3. Нажмите **Отправить заказ в Telegram** — заявка мгновенно уйдет в Telegram бот!" + cartNoteRu
        }),
        items: []
      };
    }

    // 3. Comparison mode (vs / compare / solishtir / сравни)
    if (/\bvs\b|solishtir|compare|сравни/i.test(q)) {
      const parts = q.split(/\bvs\b|bilan|and|и|,/i).map((s) => s.trim()).filter(Boolean);
      let m1 = parts[0] ? findBestModelMatch(parts[0], phones) : null;
      let m2 = parts[1] ? findBestModelMatch(parts[1], phones) : null;

      if (!m1 || !m2 || m1.id === m2.id) {
        const flagships = phones.filter((p) => p.category === 'flagship');
        m1 = m1 || flagships[0];
        m2 = (m2 && m2.id !== m1.id) ? m2 : (flagships.find((p) => p.brand !== m1.brand) || flagships[1]);
      }

      if (m1 && m2) {
        const winner = m1.price <= m2.price && m1.rating >= m2.rating ? m1.name : (m2.rating > m1.rating ? m2.name : m1.name);
        return {
          text: replyText(lang, {
            uz: `⚖️ **Taqqoslash: ${m1.name} vs ${m2.name}**\n• **Narx:** $${m1.price} vs $${m2.price}\n• **Protsessor:** ${m1.chipset} vs ${m2.chipset}\n• **Kamera:** ${m1.camera} vs ${m2.camera}\n• **Batareya:** ${m1.battery} vs ${m2.battery}\n• **Xotira:** ${m1.ram}/${m1.storage} vs ${m2.ram}/${m2.storage}\n\n💡 **Xulosa:** Narx va reyting nisbati bo‘yicha **${winner}** juda kuchli tanlov.`,
            en: `⚖️ **Comparison: ${m1.name} vs ${m2.name}**\n• **Price:** $${m1.price} vs $${m2.price}\n• **Chipset:** ${m1.chipset} vs ${m2.chipset}\n• **Camera:** ${m1.camera} vs ${m2.camera}\n• **Battery:** ${m1.battery} vs ${m2.battery}\n• **Memory:** ${m1.ram}/${m1.storage} vs ${m2.ram}/${m2.storage}\n\n💡 **Verdict:** **${winner}** stands out for overall value and rating.`,
            ru: `⚖️ **Сравнение: ${m1.name} vs ${m2.name}**\n• **Цена:** $${m1.price} vs $${m2.price}\n• **Процессор:** ${m1.chipset} vs ${m2.chipset}\n• **Камера:** ${m1.camera} vs ${m2.camera}\n• **Батарея:** ${m1.battery} vs ${m2.battery}\n• **Память:** ${m1.ram}/${m1.storage} vs ${m2.ram}/${m2.storage}\n\n💡 **Вывод:** По балансу цены и рейтинга лидирует **${winner}**.`
          }),
          items: [m1, m2]
        };
      }
    }

    // 4. Books & Gadgets query
    if (/(kitob|book|книг|read|o'qish|dasturlash|coding|biznes|gadjet|gadget|soat|watch|planshet|tablet|часы|планшет)/i.test(q)) {
      const wantGadget = /(gadjet|gadget|soat|watch|planshet|tablet|часы|планшет)/i.test(q);
      const wantCode = /(kod|code|dastur|program|js|javascript|algoritm|system|програм)/i.test(q);
      let pool = products.filter((item) => (wantGadget ? item.type === 'gadget' : true));
      if (wantCode) {
        pool = pool.filter((item) => /code|pragmatic|javascript|data|pattern|algorithm/i.test(item.title.en));
      }
      const picks = pool.slice(0, 4);
      return {
        text: replyText(lang, {
          uz: `📚 **Mahsulotlar va Kitoblar bo‘limidan sara tavsiyalar:**\nHar bir kitobning qisqacha mazmuni va \`+\` / \`-\` miqdor boshqaruvi saytdagi **Mahsulotlar / Kitoblar** bo‘limida mavjud. Mana eng mashhurlari:`,
          en: `📚 **Top picks from Products & Books:**\nEach item includes a quick summary and live \`+\` / \`-\` quantity controls right on the card. Here are top recommendations:`,
          ru: `📚 **Лучшее из раздела Товары и Книги:**\nУ каждой книги есть краткое описание и кнопки \`+\` / \`-\` прямо на карточке. Вот популярные варианты:`
        }),
        items: picks
      };
    }

    // 5. Smart Catalog Filtering (Budget + Brand + Category/Feature)
    const budget = extractBudget(q);
    const brands = detectBrands(q);
    const wantCamera = /(kamera|camera|photo|foto|камера|фото|видео|video)/i.test(q);
    const wantGaming = /(o'yin|oyin|game|gaming|pubg|fps|игр|гейм)/i.test(q);
    const wantFold = /(buklan|fold|flip|складн)/i.test(q);
    const wantBudget = /(arzon|byudjet|hamyonbop|cheap|budget|value|дешев|бюджет)/i.test(q);
    const wantFlagship = /(flagman|flagship|premium|eng zo'r|eng yaxshi|top|best|флагман|лучш|премиум)/i.test(q);
    const wantBattery = /(batareya|battery|quvvat|zaryad|аккум|батар)/i.test(q);

    // Check if user typed a specific model name directly
    const directModel = findBestModelMatch(q, phones);

    let candidates = [...phones];

    if (brands.length > 0) {
      candidates = candidates.filter((p) => {
        const b = p.brand.toLowerCase();
        const sb = (p.subBrand || '').toLowerCase();
        if (q.includes('redmi')) return sb === 'redmi';
        if (q.includes('poco')) return sb === 'poco';
        return brands.includes(b);
      });
    }

    if (budget) {
      const under = candidates.filter((p) => p.price <= budget);
      if (under.length > 0) candidates = under;
    } else if (wantBudget) {
      const cheap = candidates.filter((p) => p.price <= 380);
      if (cheap.length > 0) candidates = cheap;
    }

    if (wantCamera) {
      const cam = candidates.filter((p) => p.category === 'camera' || p.category === 'flagship' || p.camera.includes('200MP'));
      if (cam.length > 0) candidates = cam;
    } else if (wantGaming) {
      const gam = candidates.filter((p) => p.category === 'gaming' || p.chipset.includes('Elite'));
      if (gam.length > 0) candidates = gam;
    } else if (wantFold) {
      const fld = candidates.filter((p) => p.category === 'foldable');
      if (fld.length > 0) candidates = fld;
    } else if (wantFlagship) {
      const flg = candidates.filter((p) => p.category === 'flagship');
      if (flg.length > 0) candidates = flg;
    } else if (wantBattery) {
      const bat = candidates.filter((p) => parseInt(p.battery, 10) >= 5200);
      if (bat.length > 0) candidates = bat;
    }

    // Score & pick top 4
    candidates.sort((a, b) => {
      let scoreA = a.rating * 10;
      let scoreB = b.rating * 10;
      if (budget) {
        scoreA -= Math.abs(budget - a.price) * 0.03;
        scoreB -= Math.abs(budget - b.price) * 0.03;
      } else if (wantBudget) {
        scoreA -= a.price * 0.05;
        scoreB -= b.price * 0.05;
      } else if (wantFlagship || wantCamera) {
        scoreA += a.price * 0.02;
        scoreB += b.price * 0.02;
      }
      if (directModel && a.id === directModel.id) scoreA += 100;
      if (directModel && b.id === directModel.id) scoreB += 100;
      return scoreB - scoreA;
    });

    const topPicks = candidates.slice(0, 4);

    if (topPicks.length > 0) {
      const reasonUz = budget
        ? `**$${budget} gacha** byudjetga mos`
        : wantCamera
        ? `**kamera sifati** yuqori`
        : wantGaming
        ? `**o‘yinlar va yuqori FPS** uchun`
        : wantFold
        ? `**buklanuvchan ekranli**`
        : wantBudget
        ? `**hamyonbop narxli**`
        : brands.length
        ? `**${brands.map((b) => b.toUpperCase()).join(', ')}** brendidan`
        : `**eng yuqori reytingli**`;

      const reasonEn = budget
        ? `under **$${budget}**`
        : wantCamera
        ? `with **top-tier cameras**`
        : wantGaming
        ? `built for **gaming performance**`
        : wantFold
        ? `with **foldable displays**`
        : wantBudget
        ? `for **best everyday value**`
        : brands.length
        ? `from **${brands.map((b) => b.toUpperCase()).join(', ')}**`
        : `top-rated from our catalog`;

      const reasonRu = budget
        ? `в бюджете **до $${budget}**`
        : wantCamera
        ? `с **лучшими камерами**`
        : wantGaming
        ? `для **игр и высокой производительности**`
        : wantFold
        ? `со **складным экраном**`
        : wantBudget
        ? `с **отличной ценой**`
        : brands.length
        ? `от бренда **${brands.map((b) => b.toUpperCase()).join(', ')}**`
        : `с лучшим рейтингом`;

      return {
        text: replyText(lang, {
          uz: `✨ Katalogimizdagi 305+ model ichidan ${reasonUz} eng yaxshi ${topPicks.length} ta smartfonni tanladim. Istaganingizni pastdagi tugma orqali darhol savatga qo‘shishingiz mumkin:`,
          en: `✨ From our 305+ smartphone catalog, here are the top ${topPicks.length} picks ${reasonEn}. You can add any of them to your cart right below:`,
          ru: `✨ Из 305+ моделей каталога я подобрал ${topPicks.length} лучших смартфона ${reasonRu}. Любой из них можно сразу добавить в корзину:`
        }),
        items: topPicks
      };
    }

    return {
      text: replyText(lang, {
        uz: "Savolingizni biroz aniqroq yozing — masalan: `300$ gacha Xiaomi`, `eng zo'r kamera`, `o'yin uchun telefon` yoki `kitoblar`.",
        en: "Could you share a bit more detail? For example: `Xiaomi under $300`, `best camera phone`, `gaming phone`, or `books`.",
        ru: "Уточните, пожалуйста, запрос — например: `Xiaomi до 300$`, `лучшая камера`, `игровой телефон` или `книги`."
      }),
      items: []
    };
  }

  return { generateResponse };
})();
