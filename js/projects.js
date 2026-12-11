// Проекты на трёх языках. Порядок совпадает с 3D-модельками в models.js.
export const PROJECTS = [
  {
    id: 'cyberclub',
    name: { ru: 'CyberClub', uz: 'CyberClub', en: 'CyberClub' },
    short: { ru: 'Софт для компьютерных клубов', uz: 'Kompyuter klublari uchun dastur', en: 'Software for computer clubs' },
    desc: {
      ru: 'Программа для компьютерного клуба: экран блокировки ПК, каталог игр, таймер сеанса, касса и админка на русском и узбекском.',
      uz: 'Kompyuter klubi uchun dastur: kompyuterni bloklash ekrani, o‘yinlar katalogi, seans taymeri, kassa va rus hamda o‘zbek tilidagi admin panel.',
      en: 'Software for a computer club: PC lock screen, game catalogue, session timer, cash desk and an admin panel in Russian and Uzbek.',
    },
    role: {
      ru: 'Делаем вдвоём. Моя часть: оболочка на компьютерах игроков.',
      uz: 'Ikki kishi qilyapmiz. Mening qismim: o‘yinchilar kompyuteridagi qobiq dastur.',
      en: 'A two-person project. My part is the shell that runs on players’ PCs.',
    },
    tags: ['Tauri', 'React', 'TypeScript'],
    links: [],
  },
  {
    id: 'codemind',
    name: { ru: 'Code Mind', uz: 'Code Mind', en: 'Code Mind' },
    short: { ru: 'Тренажёр Python', uz: 'Python trenajyori', en: 'Python trainer' },
    desc: {
      ru: 'Тренажёр к собеседованиям по Python: термин простыми словами, ответ как на собеседовании и пример кода. Ставится на телефон как приложение.',
      uz: 'Python bo‘yicha suhbatlarga tayyorlanish trenajyori: atama oddiy so‘zlar bilan, suhbatdagidek javob va kod namunasi. Telefonga ilova kabi o‘rnatiladi.',
      en: 'A Python interview trainer: each term in plain words, an interview-style answer and a code example. Installs on a phone like an app.',
    },
    role: { ru: 'Сделал сам.', uz: 'O‘zim yaratganman.', en: 'Built it myself.' },
    tags: ['JavaScript', 'PWA'],
    links: [
      { kind: 'open', href: 'https://ascon5.github.io/pypocket/' },
      { kind: 'code', href: 'https://github.com/ascon5/pypocket' },
    ],
  },
  {
    id: 'davomat',
    name: { ru: 'Давомат для ТТЖ', uz: 'TTJ uchun davomat', en: 'Dorm attendance' },
    short: { ru: 'Учёт посещаемости общежития', uz: 'Yotoqxona davomati', en: 'Attendance for a student dorm' },
    desc: {
      ru: 'Веб-система учёта посещаемости студентов в общежитии (ТТЖ) с панелью для администрации.',
      uz: 'Talabalar turar joyida (TTJ) talabalar davomatini hisobga olish uchun veb-tizim, ma’muriyat uchun panel bilan.',
      en: 'A web system that tracks student attendance in a university dorm, with a panel for the administration.',
    },
    role: {
      ru: 'Делали вдвоём с другом. Моя часть: авторизация, роль суперадмина и база данных.',
      uz: 'Do‘stim bilan birga qildik. Mening qismim: avtorizatsiya, superadmin roli va ma’lumotlar bazasi.',
      en: 'Built with a friend. My part was authentication, the super-admin role and the database.',
    },
    tags: ['NestJS', 'PostgreSQL', 'React'],
    links: [],
  },
  {
    id: 'newsfeed',
    name: { ru: 'News Feed', uz: 'News Feed', en: 'News Feed' },
    short: { ru: 'Бот новостей для Telegram', uz: 'Telegram uchun yangiliklar boti', en: 'Telegram news bot' },
    desc: {
      ru: 'Бот сам собирает свежие новости про IT, ИИ, технику, науку и игры и публикует их в Telegram-канал. Работает на GitHub Actions, без своего сервера.',
      uz: 'Bot IT, sun’iy intellekt, texnika, fan va o‘yinlar haqidagi yangi xabarlarni o‘zi yig‘adi va Telegram kanalga joylaydi. GitHub Actions’da ishlaydi, alohida server kerak emas.',
      en: 'The bot gathers fresh news on IT, AI, tech, science and games and posts it to a Telegram channel. Runs on GitHub Actions with no server of its own.',
    },
    role: { ru: 'Сделал сам.', uz: 'O‘zim yaratganman.', en: 'Built it myself.' },
    tags: ['Python', 'GitHub Actions'],
    links: [{ kind: 'code', href: 'https://github.com/ascon5/news-feed' }],
  },
  {
    id: 'uyhisob',
    name: { ru: 'UyHisob', uz: 'UyHisob', en: 'UyHisob' },
    short: { ru: 'Бот для коммунальных счетов', uz: 'Kommunal to‘lovlar boti', en: 'Utility bills bot' },
    desc: {
      ru: 'Личный Telegram-бот для учёта счетов за свет, газ и интернет. Работает на узбекском и русском.',
      uz: 'Elektr, gaz va internet to‘lovlarini hisobga olish uchun shaxsiy Telegram-bot. O‘zbek va rus tillarida ishlaydi.',
      en: 'A personal Telegram bot that keeps track of electricity, gas and internet bills. Works in Uzbek and Russian.',
    },
    role: { ru: 'Сделал сам.', uz: 'O‘zim yaratganman.', en: 'Built it myself.' },
    tags: ['Python', 'Telegram Bot API'],
    links: [{ kind: 'code', href: 'https://github.com/ascon5/uy-hisob' }],
  },
];
