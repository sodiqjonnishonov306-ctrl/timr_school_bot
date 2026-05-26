const TelegramBot = require('node-telegram-bot-api');

// BotFather'dan olgan tokenni shu yerga qo'yasiz
const token = '8486745562:AAEwDm-rgYfjKJxkSU--hmLeByTYyN1RSEY'; 
const bot = new TelegramBot(token, { polling: true });

// Adminlar guruhining ID raqami (masalan: -100123456789)
const adminGroupId = 'GURUH_ID_RAQAMI'; 
// Vercel yoki GitHub Pages'ga yuklagan html saytingiz ssilkasi
const webAppUrl = 'SIZNING_WEB_APP_SSILKANGIZ'; 

// /start buyrug'i
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    
    bot.sendMessage(chatId, "Assalomu alaykum! Time School'ga xush kelibsiz.\n\nRo'yxatdan o'tish uchun quyidagi tugmani bosing:", {
        reply_markup: {
            inline_keyboard: [
                [{
                    text: "🎓 Onlayn ro'yxatdan o'tish",
                    web_app: { url: webAppUrl } // Tugmani bossa ekran ochiladi
                }]
            ]
        }
    });
});

// Web App'dan kelgan ma'lumotni ushlab olish
bot.on('message', async (msg) => {
    // Agar xabar web app'dan kelgan bo'lsa
    if (msg.web_app_data) {
        const chatId = msg.chat.id;
        
        // JSON ma'lumotni js obyektiga o'giramiz
        const data = JSON.parse(msg.web_app_data.data);

        // 1. Admin guruhga yuboriladigan xabar
        const adminMessage = `🔔 Yangi o'quvchi ro'yxatdan o'tdi!\n\n👤 Ism: ${data.ism}\n👥 Familiya: ${data.familiya}\n📞 Telefon: ${data.telefon}`;
        
        try {
            await bot.sendMessage(adminGroupId, adminMessage);
            
            // 2. O'quvchiga tasdiq va kategoriyali menyu yuborish
            const menuOptions = {
                reply_markup: {
                    inline_keyboard: [
                        [{ text: "🌐 Xorijiy tillar", callback_data: "langs" }],
                        [{ text: "💻 Zamonaviy kasblar (IT)", callback_data: "it_skills" }],
                        [{ text: "📚 Gumanitar va Aniq fanlar", callback_data: "sciences" }]
                    ]
                }
            };

            await bot.sendMessage(chatId, `Muvaffaqiyatli ro'yxatdan o'tdingiz, ${data.ism}! 🎉\n\nQaysi yo'nalish bo'yicha o'qimoqchisiz? Quyidagilardan birini tanlang:`, menuOptions);

        } catch (error) {
            console.error("Xatolik yuz berdi:", error);
            bot.sendMessage(chatId, "Kechirasiz, tizimda xatolik yuz berdi. Iltimos keyinroq qayta urinib ko'ring.");
        }
    }
});