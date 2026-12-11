// Тексты сайта на трёх языках. Ключи совпадают с data-i в index.html.
export const LANGS = ['ru', 'uz', 'en'];

export const T = {
  ru: {
    title: 'Asadbek Umirbekovich: инженер и разработчик',
    description: 'Портфолио Асадбека: программы, боты и приложения, роботы и CTF. Computer Engineering, UrSU.',
    slides: { home: 'Главная', about: 'Обо мне', projects: 'Проекты', achievements: 'Достижения', skills: 'Навыки', contact: 'Контакты' },
    hero: {
      pill: 'Открыт к сотрудничеству',
      lead: 'Студент Computer Engineering в UrSU. Пишу программы, ботов и приложения, собираю роботов и участвую в CTF.',
      cta: 'Смотреть проекты',
      hint: 'Листай вниз',
    },
    about: {
      h: 'Код и железо в одном проекте',
      text: 'Учусь в Ургенчском государственном университете. Пишу ботов, сайты и приложения, собираю роботов на Arduino. Участвую в CTF и киберспортивных турнирах.',
      t1when: '2025 — сейчас', t1: 'Ургенчский государственный университет', t1s: 'Computer Engineering, факультет интеллектуальных наук и технологий',
      t2when: '2024 — 2025', t2: 'ТАТУ, Ургенчский филиал', t2s: 'Поступил на грант. В 2025 филиал вошёл в состав UrSU',
      t3when: '2026', t3: 'CyberClub', t3s: 'Делаем с другом программу для компьютерных клубов',
    },
    projects: { h: 'Что я сделал', open: 'Открыть', code: 'Код на GitHub', hint: '← → листать проекты' },
    ach: {
      h: 'Чем горжусь',
      a1big: '13 место', a1: 'CTF, 100+ команд', a1s: 'Команды из 16 стран, Central Asian University, Ташкент',
      a2big: '2000', a2: 'роботов', a2s: 'Командный рекорд Гиннесса, 2024',
      a3big: 'Грант', a3: 'ТАТУ', a3s: 'Поступил на бюджет в 2024',
      a4big: 'Лидер', a4: 'Союз молодёжи', a4s: 'Был лидером в студенческом активе UrSU',
      a5big: 'Ziyo Cup', a5: 'киберспорт', a5s: 'Участник турнира',
      a6big: '+ ещё', a6: 'много соревнований', a6s: 'Небольшие турниры и конкурсы',
    },
    skills: {
      h: 'С чем работаю',
      g1: 'Языки программирования', g2: 'Сайты и приложения', g3: 'Боты, железо и безопасность', g4: 'Люди и проекты',
      bots: 'Telegram-боты', robotics: 'Робототехника', lead: 'Лидерство', team: 'Работа в команде', pm: 'Управление проектами',
    },
    contact: {
      h: 'Есть идея или проект?<br>Напиши мне',
      mail: 'Почта',
      place: 'Ургенч, Узбекистан · работаю очно и удалённо',
    },
  },

  uz: {
    title: 'Asadbek Umirbekovich: muhandis va dasturchi',
    description: 'Asadbekning portfoliosi: dasturlar, botlar va ilovalar, robotlar va CTF. Computer Engineering, UrDU.',
    slides: { home: 'Bosh sahifa', about: 'Men haqimda', projects: 'Loyihalar', achievements: 'Yutuqlar', skills: 'Ko‘nikmalar', contact: 'Aloqa' },
    hero: {
      pill: 'Hamkorlikka ochiqman',
      lead: 'UrDU talabasi, Computer Engineering yo‘nalishi. Dasturlar, botlar va ilovalar yarataman, robotlar yig‘aman va CTF musobaqalarida qatnashaman.',
      cta: 'Loyihalarni ko‘rish',
      hint: 'Pastga suring',
    },
    about: {
      h: 'Kod va qurilmalar bitta loyihada',
      text: 'Urganch davlat universitetida o‘qiyman. Botlar, saytlar va ilovalar yozaman, Arduino’da robotlar yig‘aman. CTF va kibersport turnirlarida qatnashaman.',
      t1when: '2025 — hozir', t1: 'Urganch davlat universiteti', t1s: 'Computer Engineering, Intellektual ilmlar va texnologiyalar fakulteti',
      t2when: '2024 — 2025', t2: 'TATU Urganch filiali', t2s: 'Grant asosida o‘qishga kirdim. 2025-yilda filial UrDU tarkibiga qo‘shildi',
      t3when: '2026', t3: 'CyberClub', t3s: 'Do‘stim bilan kompyuter klublari uchun dastur yaratyapmiz',
    },
    projects: { h: 'Nimalar qildim', open: 'Ochish', code: 'GitHub’dagi kod', hint: '← → loyihalarni almashtirish' },
    ach: {
      h: 'Faxrlanadigan natijalarim',
      a1big: '13-o‘rin', a1: 'CTF, 100+ jamoa', a1s: '16 davlatdan jamoalar, Central Asian University, Toshkent',
      a2big: '2000', a2: 'robot', a2s: 'Ginnesning jamoaviy rekordi, 2024',
      a3big: 'Grant', a3: 'TATU', a3s: '2024-yilda davlat granti asosida o‘qishga kirdim',
      a4big: 'Yetakchi', a4: 'Yoshlar ittifoqi', a4s: 'UrDU talabalar faollari yetakchisi bo‘lganman',
      a5big: 'Ziyo Cup', a5: 'kibersport', a5s: 'Turnir ishtirokchisi',
      a6big: '+ yana', a6: 'ko‘plab musobaqalar', a6s: 'Kichik turnir va tanlovlar',
    },
    skills: {
      h: 'Nimalar bilan ishlayman',
      g1: 'Dasturlash tillari', g2: 'Saytlar va ilovalar', g3: 'Botlar, qurilmalar va xavfsizlik', g4: 'Jamoa va loyihalar',
      bots: 'Telegram botlar', robotics: 'Robototexnika', lead: 'Yetakchilik', team: 'Jamoada ishlash', pm: 'Loyiha boshqaruvi',
    },
    contact: {
      h: 'G‘oya yoki loyiha bormi?<br>Menga yozing',
      mail: 'Pochta',
      place: 'Urganch, O‘zbekiston · oflayn va masofadan ishlayman',
    },
  },

  en: {
    title: 'Asadbek Umirbekovich: engineer and developer',
    description: 'Asadbek’s portfolio: software, bots and apps, robots and CTFs. Computer Engineering, UrSU.',
    slides: { home: 'Home', about: 'About', projects: 'Projects', achievements: 'Achievements', skills: 'Skills', contact: 'Contact' },
    hero: {
      pill: 'Open to collaboration',
      lead: 'Computer Engineering student at UrSU. I build software, bots and apps, assemble robots and compete in CTFs.',
      cta: 'See projects',
      hint: 'Scroll down',
    },
    about: {
      h: 'Code and hardware in one project',
      text: 'I study at Urgench State University. I write bots, websites and apps and build robots with Arduino. I compete in CTFs and esports tournaments.',
      t1when: '2025 — now', t1: 'Urgench State University', t1s: 'Computer Engineering, Faculty of Intellectual Sciences and Technologies',
      t2when: '2024 — 2025', t2: 'TUIT, Urgench branch', t2s: 'Admitted on a state grant. In 2025 the branch became part of UrSU',
      t3when: '2026', t3: 'CyberClub', t3s: 'Building software for computer clubs with a friend',
    },
    projects: { h: 'What I’ve built', open: 'Open', code: 'Code on GitHub', hint: '← → switch projects' },
    ach: {
      h: 'What I’m proud of',
      a1big: '13th place', a1: 'CTF, 100+ teams', a1s: 'Teams from 16 countries, Central Asian University, Tashkent',
      a2big: '2000', a2: 'robots', a2s: 'Team Guinness World Record, 2024',
      a3big: 'Grant', a3: 'TUIT', a3s: 'Admitted on a state grant in 2024',
      a4big: 'Leader', a4: 'Youth Union', a4s: 'Former student leader at UrSU',
      a5big: 'Ziyo Cup', a5: 'esports', a5s: 'Tournament participant',
      a6big: '+ more', a6: 'many contests', a6s: 'Smaller tournaments and competitions',
    },
    skills: {
      h: 'What I work with',
      g1: 'Programming languages', g2: 'Web and apps', g3: 'Bots, hardware and security', g4: 'People and projects',
      bots: 'Telegram bots', robotics: 'Robotics', lead: 'Leadership', team: 'Teamwork', pm: 'Project management',
    },
    contact: {
      h: 'Got an idea or a project?<br>Message me',
      mail: 'Email',
      place: 'Urgench, Uzbekistan · on-site and remote',
    },
  },
};

export const get = (lang, key) => key.split('.').reduce((o, k) => o?.[k], T[lang]) ?? key;
