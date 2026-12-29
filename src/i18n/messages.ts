import type { Locale } from "@/types/family";

export interface AppMessages {
  brand: {
    name: string;
    subtitle: string;
    seasonBadge: string;
  };
  nav: {
    home: string;
    wishlist: string;
    reveal: string;
    family: string;
    memories: string;
    admin: string;
    profile: string;
    login: string;
    logout: string;
    effectsOn: string;
    effectsOff: string;
  };
  music: {
    promptTitle: string;
    promptDescription: string;
    acceptButton: string;
    declineButton: string;
    play: string;
    pause: string;
    mute: string;
    unmute: string;
    volume: string;
    nowPlaying: string;
    pausedLabel: string;
    controlsAria: string;
  };
  home: {
    eyebrow: string;
    heroTitlePrefix: string;
    heroTitleGold: string;
    heroTitleSuffix: string;
    heroDescription: string;
    ctaWishlist: string;
    ctaReveal: string;
    ctaFamily: string;
    ctaLogin: string;
    celebrationCardTag: string;
    celebrationCardTitle: string;
    celebrationCardMeta: string;
    countdownTitle: string;
    countdownSubtitle: string;
    countdownCelebrationReady: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
    hubTitle: string;
    hubSubtitle: string;
    hubCards: {
      wishlist: {
        badge: string;
        title: string;
        description: string;
        action: string;
      };
      reveal: {
        badge: string;
        title: string;
        description: string;
        action: string;
      };
      family: {
        badge: string;
        title: string;
        description: string;
        action: string;
      };
    };
    howItWorksEyebrow: string;
    howItWorksTitle: string;
    howItWorksSubtitle: string;
    steps: Array<{
      number: string;
      title: string;
      description: string;
      actionLabel: string;
      href: "/login" | "/wishlist" | "/santa" | "/reveal" | "/memories" | "/family";
    }>;
  };
  auth: {
    eyebrow: string;
    title: string;
    subtitle: string;
    selectMemberLabel: string;
    submitButton: string;
    adminBadge: string;
    alreadySignedIn: string;
    goToProfile: string;
    loggedInToast: string;
    loggedOutToast: string;
  };
  family: {
    eyebrow: string;
    title: string;
    subtitle: string;
    submittedBadge: string;
    pendingBadge: string;
    viewProfileButton: string;
    myDashboardBadge: string;
    adminBadge: string;
  };
  profile: {
    eyebrow: string;
    guestTitle: string;
    guestDescription: string;
    loginButton: string;
    dashboardTitle: string;
    editProfileTitle: string;
    avatarLabel: string;
    bioLabel: string;
    favoriteNoteLabel: string;
    saveProfileButton: string;
    profileSavedToast: string;
    myWishlistSummaryTitle: string;
    openWishlistButton: string;
    openAdminButton: string;
    uploadedMemoriesTitle: string;
  };
  wishlist: {
    eyebrow: string;
    title: string;
    subtitle: string;
    deadlineOpenBadge: string;
    deadlineLockedBadge: string;
    privacyBanner: string;
    guestTitle: string;
    guestDescription: string;
    formTitleCreate: string;
    formTitleEdit: string;
    oneGiftRuleNote: string;
    giftTitleLabel: string;
    giftTitlePlaceholder: string;
    giftNoteLabel: string;
    giftNotePlaceholder: string;
    giftImageLabel: string;
    uploadRequiredHint: string;
    submitButton: string;
    updateButton: string;
    deleteButton: string;
    savedToast: string;
    deletedToast: string;
    familyStatusTitle: string;
    submittedStatus: string;
    pendingStatus: string;
  };
  reveal: {
    eyebrow: string;
    title: string;
    subtitle: string;
    lockedBannerTitle: string;
    lockedBannerDescription: string;
    unlockedBannerTitle: string;
    unlockedBannerDescription: string;
    openBoxButton: string;
    openedBadge: string;
    wishedSideTitle: string;
    adminSideTitle: string;
    noWishlistText: string;
    noAdminGiftText: string;
    boxOpenedToast: string;
    sealedUntilLabel: string;
  };
  memories: {
    eyebrow: string;
    title: string;
    subtitle: string;
    uploadTitle: string;
    captionLabel: string;
    captionPlaceholder: string;
    photoLabel: string;
    publishButton: string;
    publishedToast: string;
    deletedToast: string;
    emptyTitle: string;
    emptyDescription: string;
    loginToUpload: string;
  };
  footer: {
    tagline: string;
    traditionNote: string;
  };
}

export const MESSAGES: Record<Locale, AppMessages> = {
  uz: {
    brand: {
      name: "MY FAMILY",
      subtitle: "Oilaviy Yangi yil sovg‘alari platformasi",
      seasonBadge: "Yangi yil · 2026–2027",
    },
    nav: {
      home: "Bosh sahifa",
      wishlist: "Wishlist",
      reveal: "Reveal",
      family: "Family",
      memories: "Xotiralar",
      admin: "Admin",
      profile: "Profilim",
      login: "Kirish",
      logout: "Chiqish",
      effectsOn: "Qor va chiroqlar yoqilgan",
      effectsOff: "Qor va chiroqlar o‘chirilgan",
    },
    music: {
      promptTitle: "Sehrli Yangi yil musiqasini yoqasizmi?",
      promptDescription:
        "Mayin bayram kuyi barcha sahifalar bo‘ylab fon musiqasi sifatida davom etadi.",
      acceptButton: "Musiqani yoqish",
      declineButton: "Hozir emas",
      play: "Ijro etish",
      pause: "To‘xtatish",
      mute: "Ovozni o‘chirish",
      unmute: "Ovozni yoqish",
      volume: "Ovoz balandligi",
      nowPlaying: "Bayram kuyi ijro etilmoqda",
      pausedLabel: "Musiqa pauzada",
      controlsAria: "Bayram musiqasi boshqaruvi",
    },
    home: {
      eyebrow: "Oilaviy Yangi yil sehri · Emerald & Gold",
      heroTitlePrefix: "Yaqinlaringizga ",
      heroTitleGold: "sirli va unutilmas",
      heroTitleSuffix: " Yangi yil sovg‘alarini ulashing",
      heroDescription:
        "MY FAMILY — 6 nafar oila a’zosi uchun yaratilgan nafis Yangi yil sovg‘alari platformasi. Har bir a’zo o‘zining 1 ta orzu sovg‘asini rasm bilan kiritadi, barcha tanlovlar 31-dekabrgacha sir saqlanadi va bayram kechasida bir vaqtda ochiladi.",
      ctaWishlist: "Wishlist’ga o‘tish",
      ctaReveal: "31-dekabr Reveal",
      ctaFamily: "Oila profillari",
      ctaLogin: "Ismingiz bilan kirish",
      celebrationCardTag: "31-dekabr · 2026",
      celebrationCardTitle: "Sir saqlangan orzular va haqiqiy sovg‘alar uchrashuvi",
      celebrationCardMeta:
        "Wishlist maxfiyligi server va ma’lumotlar bazasi darajasida himoyalangan: 31-dekabrgacha har kim faqat o‘ziniki va Secret Santa’da tushgan odamniki ko‘radi.",
      countdownTitle: "31-dekabr Reveal kechasigacha qoldi",
      countdownSubtitle:
        "2026-yil 31-dekabr soat 00:00 da barcha oila a’zolari uchun sovg‘alar bir vaqtda ochiladi",
      countdownCelebrationReady:
        "Reveal vaqti keldi! Barcha sovg‘alar ochildi — bayram muborak!",
      days: "Kun",
      hours: "Soat",
      minutes: "Daqiqa",
      seconds: "Soniya",
      hubTitle: "Asosiy bo‘limlar",
      hubSubtitle:
        "Oila a’zolarining shaxsiy kabinetlari, maxfiy Wishlist va 31-dekabr Reveal sahifalariga tezkor o‘tish.",
      hubCards: {
        wishlist: {
          badge: "1 ta sovg‘a · 30-dekabrgacha",
          title: "Wishlist",
          description:
            "O‘zingiz istagan 1 ta sovg‘aning nomi va rasmini yuklang. 30-dekabrgacha tahrirlash mumkin, 31-dekabrgacha boshqalar ko‘ra olmaydi.",
          action: "Wishlist’ga o‘tish",
        },
        reveal: {
          badge: "31-dekabr 2026",
          title: "Reveal",
          description:
            "Belgilangan vaqtda barcha sovg‘alar bir vaqtda ochiladi: har bir a’zoning tanlagan sovg‘asi va Secret Santa tayyorlagan sovg‘a yonma-yon chiqadi.",
          action: "Reveal sahifasiga o‘tish",
        },
        family: {
          badge: "6 ta oila a’zosi",
          title: "Family",
          description:
            "Adamla Baxodirxon, Oyimla Kamolaxon, Buvimla Saidaxon, Akamla Abduraxmon, Usmonxon va XADICHAXON profillari hamda shaxsiy dashboardlari.",
          action: "Oilani ko‘rish",
        },
      },
      howItWorksEyebrow: "5 bosqichli jarayon",
      howItWorksTitle: "MY FAMILY qanday ishlaydi?",
      howItWorksSubtitle:
        "Xavfsiz kirishdan tortib 31-dekabrdagi tantanali ochilish va xotiralargacha.",
      steps: [
        {
          number: "01",
          title: "O‘z ismingiz bilan kiring",
          description:
            "6 nafar oila a’zosi ro‘yxatidan o‘z ismingizni bosing va kiring.",
          actionLabel: "Kirish sahifasi",
          href: "/login",
        },
        {
          number: "02",
          title: "1 ta orzu sovg‘asini yuklang",
          description:
            "Wishlist bo‘limida faqat 1 ta sovg‘a nomi va haqiqiy rasmini yuklang. Tahrirlash 30-dekabr 2026-yilgacha ochiq.",
          actionLabel: "Wishlist’ni to‘ldirish",
          href: "/wishlist",
        },
        {
          number: "03",
          title: "Secret Santa sovg‘a tayyorlaydi",
          description:
            "Har kimga bir kishi sir tanlanadi: uning wishlistini ko‘ring va sovg‘angizni yozib qo‘ying.",
          actionLabel: "Secret Santa",
          href: "/santa",
        },
        {
          number: "04",
          title: "31-dekabrgacha sir saqlanadi",
          description:
            "Backend va database maxfiyligi tufayli 31-dekabrgacha hech kim boshqalarning tanlagan sovg‘asini ko‘ra olmaydi.",
          actionLabel: "Reveal holati",
          href: "/reveal",
        },
        {
          number: "05",
          title: "31-dekabrda bir vaqtda ochish",
          description:
            "Reveal kuni tanlangan va haqiqiy sovg‘alar yonma-yon ochiladi hamda barcha xotira rasmlari saqlanadi.",
          actionLabel: "Xotiralar bo‘limi",
          href: "/memories",
        },
      ],
    },
    auth: {
      eyebrow: "Xavfsiz oilaviy kirish",
      title: "O‘z ismingizni tanlab tizimga kiring",
      subtitle:
        "Ismingizni bosing va kiring. Boshqaning nomidan kirmang, aks holda sir ochilib qoladi.",
      selectMemberLabel: "1. Oila a’zosini tanlang",
      submitButton: "Tizimga kirish",
      adminBadge: "Administrator",
      alreadySignedIn: "Siz hozir {name} sifatida tizimga kirgansiz.",
      goToProfile: "Profil va Dashboard’ga o‘tish",
      loggedInToast: "{name} sifatida tizimga kirdingiz!",
      loggedOutToast: "Tizimdan muvaffaqiyatli chiqdingiz.",
    },
    family: {
      eyebrow: "Oila a’zolari · 6 nafar",
      title: "Family — Oila profillari va Dashboardlar",
      subtitle:
        "Barcha 6 ta oila a’zosi profillari. Har bir a’zoning shaxsiy sahifasini ochishingiz va wishlist topshirish holatini ko‘rishingiz mumkin.",
      submittedBadge: "Wishlist topshirilgan",
      pendingBadge: "Wishlist kutilmoqda",
      viewProfileButton: "Profil va Dashboard",
      myDashboardBadge: "Sizning profilingiz",
      adminBadge: "Administrator",
    },
    profile: {
      eyebrow: "Shaxsiy profil va Dashboard",
      guestTitle: "Shaxsiy dashboard uchun tizimga kiring",
      guestDescription:
        "Siz hozir mehmon sifatida ko‘ryapsiz. O‘z ismingizni tanlab kirganingizdan so‘ng profil rasmini yuklashingiz, ma’lumotlaringizni tahrirlashingiz va wishlist topshirishingiz mumkin.",
      loginButton: "Ism tanlab kirish",
      dashboardTitle: "Shaxsiy Dashboard",
      editProfileTitle: "Profil rasmi va ma’lumotlarini tahrirlash",
      avatarLabel: "Profil rasmi (Storage upload)",
      bioLabel: "O‘zingiz haqingizda",
      favoriteNoteLabel: "Sovg‘a didi va qiziqishlar",
      saveProfileButton: "Profilni saqlash",
      profileSavedToast: "Profil ma’lumotlari muvaffaqiyatli saqlandi!",
      myWishlistSummaryTitle: "Mening Wishlist holatim",
      openWishlistButton: "Wishlist’ni boshqarish",
      openAdminButton: "Administrator panelini ochish",
      uploadedMemoriesTitle: "Yuklagan xotira rasmlari",
    },
    wishlist: {
      eyebrow: "Maxfiy sovg‘a tanlovi · 1 ta sovg‘a",
      title: "Wishlist — Shaxsiy sovg‘a ro‘yxati",
      subtitle:
        "Har bir oila a’zosi 2026-yil 30-dekabrgacha faqat 1 ta sovg‘a nomi va rasmini yuklaydi. 31-dekabrgacha barcha tanlovlar qat’iy sir saqlanadi.",
      deadlineOpenBadge: "Tahrirlash ochiq: 30-dekabr 2026-yilgacha",
      deadlineLockedBadge: "30-dekabr muddati tugagan — Tahrirlash bloklangan",
      privacyBanner:
        "Qat’iy maxfiylik: siz faqat o‘z wishlist’ingizni ko‘rasiz va tahrirlaysiz. Boshqalarning tanlagan sovg‘asi 31-dekabrgacha faqat uning Secret Santa’si ko‘radi!",
      guestTitle: "Wishlist topshirish uchun o‘z ismingiz bilan kiring",
      guestDescription:
        "Quyida oila a’zolarining topshirish holatini ko‘rishingiz mumkin. O‘z sovg‘angizni kiritish uchun tizimga kiring.",
      formTitleCreate: "Yangi sovg‘a tanlash (faqat 1 ta)",
      formTitleEdit: "Tanlangan sovg‘ani tahrirlash",
      oneGiftRuleNote:
        "Eslatma: har bir a’zo faqat 1 ta sovg‘a tanlay oladi. Rasm yuklanmaguncha Saqlash tugmasi faollashmaydi.",
      giftTitleLabel: "Sovg‘a nomi (majburiy)",
      giftTitlePlaceholder: "Masalan, Klassik qo‘l soati yoki Kashmir sharf",
      giftNoteLabel: "Qo‘shimcha izoh (ixtiyoriy)",
      giftNotePlaceholder: "Rangi, o‘lchami yoki istalgan model haqida...",
      giftImageLabel: "Sovg‘a rasmi (majburiy — Storage’ga yuklanadi)",
      uploadRequiredHint: "Submit tugmasi faollashishi uchun rasm yuklang.",
      submitButton: "Wishlist’ni saqlash",
      updateButton: "O‘zgarishlarni saqlash",
      deleteButton: "Bekor qilish / O‘chirish",
      savedToast: "Wishlist muvaffaqiyatli saqlandi!",
      deletedToast: "Wishlist o‘chirildi.",
      familyStatusTitle: "Oila a’zolarining topshirish holati (sovg‘alar yashirin)",
      submittedStatus: "Topshirilgan",
      pendingStatus: "Hali topshirilmagan",
    },
    reveal: {
      eyebrow: "31-dekabr 2026 · Katta Yangi yil ochilishi",
      title: "Reveal — Sehrli sovg‘alar ochilishi",
      subtitle:
        "Belgilangan vaqtda hamma uchun bir vaqtda ochiladi: har bir oila a’zosining tanlagan sovg‘asi va Secret Santa sovg‘asi yonma-yon!",
      lockedBannerTitle: "Sovg‘alar 31-dekabr 2026-yilgacha muhrlangan",
      lockedBannerDescription:
        "Reveal vaqtini server nazorat qiladi. 2026-yil 31-dekabr soat 00:00 (Toshkent vaqti) kelishi bilan barcha 6 ta quti hamma uchun bir vaqtda ochiladi.",
      unlockedBannerTitle: "Yangi yil Reveal ochildi!",
      unlockedBannerDescription:
        "Har bir oila a’zosining sovg‘a qutisini navbat bilan oching — tanlangan orzu va Secret Santa sovg‘asini yonma-yon ko‘ring!",
      openBoxButton: "Sovg‘a qutisini ochish",
      openedBadge: "Ochildi",
      wishedSideTitle: "Tanlagan sovg‘asi (Wishlist)",
      adminSideTitle: "Secret Santa sovg‘asi",
      noWishlistText: "Wishlist topshirilmagan",
      noAdminGiftText: "Santa sovg‘asi hali kiritilmagan",
      boxOpenedToast: "Tabriklaymiz! Sovg‘a qutisi tantanali ochildi!",
      sealedUntilLabel: "31-dekabr 2026 kuni ochiladi",
    },
    memories: {
      eyebrow: "Oilaviy fotoalbom · Xotiralar",
      title: "Yangi yil xotiralari galereyasi",
      subtitle:
        "Oila a’zolari bayram tayyorgarligi hamda sovg‘a ochish jarayonidan olgan rasmlarini shu yerda abadiy saqlaydi.",
      uploadTitle: "Yangi xotira rasmini yuklash",
      captionLabel: "Rasm izohi",
      captionPlaceholder: "Masalan, Archa bezatish paytidagi samimiy lahza...",
      photoLabel: "Xotira rasmi (Storage upload)",
      publishButton: "Xotiraga saqlash",
      publishedToast: "Rasm xotiralar bo‘limiga saqlandi!",
      deletedToast: "Xotira rasmi o‘chirildi.",
      emptyTitle: "Hali xotira rasmlari yuklanmagan",
      emptyDescription:
        "Birinchi bo‘lib bayram tayyorgarligi yoki archa yonidagi rasmingizni yuklang!",
      loginToUpload: "Xotira rasmi yuklash uchun tizimga kiring",
    },
    footer: {
      tagline:
        "MY FAMILY — Oila davrasida mehr, sirli sovg‘alar va unutilmas Yangi yil xotiralarini yaratish platformasi.",
      traditionNote: "Emerald & Gold · 2026–2027 Oilaviy kolleksiya",
    },
  },
  ru: {
    brand: {
      name: "MY FAMILY",
      subtitle: "Семейная платформа новогодних подарков",
      seasonBadge: "Новый год · 2026–2027",
    },
    nav: {
      home: "Главная",
      wishlist: "Wishlist",
      reveal: "Reveal",
      family: "Family",
      memories: "Воспоминания",
      admin: "Админ",
      profile: "Профиль",
      login: "Войти",
      logout: "Выйти",
      effectsOn: "Снег и гирлянды включены",
      effectsOff: "Снег и гирлянды выключены",
    },
    music: {
      promptTitle: "Включить волшебную новогоднюю музыку?",
      promptDescription:
        "Нежная праздничная мелодия будет непрерывно играть при переходе между страницами.",
      acceptButton: "Включить музыку",
      declineButton: "Не сейчас",
      play: "Воспроизвести",
      pause: "Пауза",
      mute: "Без звука",
      unmute: "Включить звук",
      volume: "Громкость",
      nowPlaying: "Играет праздничная мелодия",
      pausedLabel: "Музыка на паузе",
      controlsAria: "Управление праздничной музыкой",
    },
    home: {
      eyebrow: "Семейное новогоднее волшебство · Emerald & Gold",
      heroTitlePrefix: "Дарите близким ",
      heroTitleGold: "тайные и незабываемые",
      heroTitleSuffix: " новогодние подарки",
      heroDescription:
        "MY FAMILY — семейная платформа для 6 близких. Каждый выбирает 1 желанный подарок с фото до 30 декабря, все пожелания хранятся в секрете до 31 декабря и открываются одновременно в полночь.",
      ctaWishlist: "Открыть Wishlist",
      ctaReveal: "Reveal 31 декабря",
      ctaFamily: "Профили семьи",
      ctaLogin: "Войти по имени",
      celebrationCardTag: "31 декабря · 2026",
      celebrationCardTitle: "Встреча тайных желаний и реальных подарков",
      celebrationCardMeta:
        "Приватность Wishlist защищена на сервере: до 31 декабря чужое желание видит только его Тайный Санта.",
      countdownTitle: "До открытия подарков 31 декабря",
      countdownSubtitle:
        "31 декабря 2026 года в 00:00 все подарки откроются одновременно для всей семьи",
      countdownCelebrationReady:
        "Время Reveal пришло! Подарки открыты — с праздником!",
      days: "Дней",
      hours: "Часов",
      minutes: "Минут",
      seconds: "Секунд",
      hubTitle: "Основные разделы",
      hubSubtitle:
        "Быстрый переход к семейным профилям, тайному Wishlist и праздничному Reveal.",
      hubCards: {
        wishlist: {
          badge: "1 подарок · до 30 декабря",
          title: "Wishlist",
          description:
            "Загрузите название и фото 1 желанного подарка. Редактирование открыто до 30 декабря, до 31 декабря подарок скрыт от всех.",
          action: "Перейти в Wishlist",
        },
        reveal: {
          badge: "31 декабря 2026",
          title: "Reveal",
          description:
            "В назначенный час одновременно откроются все подарки: желание и подарок Тайного Санты рядом.",
          action: "Перейти к Reveal",
        },
        family: {
          badge: "6 членов семьи",
          title: "Family",
          description:
            "Профили и личные кабинеты: Adamla Baxodirxon, Oyimla Kamolaxon, Buvimla Saidaxon, Akamla Abduraxmon, Usmonxon и XADICHAXON.",
          action: "Открыть семью",
        },
      },
      howItWorksEyebrow: "5 шагов",
      howItWorksTitle: "Как работает MY FAMILY?",
      howItWorksSubtitle:
        "От безопасного входа до торжественного открытия 31 декабря и общих фото.",
      steps: [
        {
          number: "01",
          title: "Выберите своё имя и войдите",
          description:
            "Нажмите на своё имя среди 6 участников семьи, и вы войдёте.",
          actionLabel: "Страница входа",
          href: "/login",
        },
        {
          number: "02",
          title: "Загрузите 1 подарок в Wishlist",
          description:
            "Укажите название и обязательно загрузите фото. Редактировать можно до 30 декабря 2026 года.",
          actionLabel: "Заполнить Wishlist",
          href: "/wishlist",
        },
        {
          number: "03",
          title: "Тайный Санта готовит подарок",
          description:
            "Каждому тайно выпадает один человек: посмотрите его Wishlist и запишите свой подарок.",
          actionLabel: "Secret Santa",
          href: "/santa",
        },
        {
          number: "04",
          title: "Полная тайна до 31 декабря",
          description:
            "Сервер и база данных блокируют просмотр чужих Wishlist до 31 декабря 2026 года.",
          actionLabel: "Статус Reveal",
          href: "/reveal",
        },
        {
          number: "05",
          title: "Одновременный Reveal и фото",
          description:
            "31 декабря откройте пары подарков рядом и сохраните семейные фото в разделе Воспоминаний.",
          actionLabel: "Воспоминания",
          href: "/memories",
        },
      ],
    },
    auth: {
      eyebrow: "Безопасный семейный вход",
      title: "Выберите своё имя для входа",
      subtitle:
        "Нажмите на своё имя. Не входите под чужим, иначе сюрприз раскроется.",
      selectMemberLabel: "1. Выберите члена семьи",
      submitButton: "Войти",
      adminBadge: "Администратор",
      alreadySignedIn: "Вы вошли как {name}.",
      goToProfile: "Перейти в профиль",
      loggedInToast: "Вы вошли как {name}!",
      loggedOutToast: "Вы вышли из системы.",
    },
    family: {
      eyebrow: "Семья · 6 участников",
      title: "Family — Профили и дашборды",
      subtitle:
        "Личные профили всех 6 членов семьи и статус заполнения Wishlist без раскрытия самих подарков.",
      submittedBadge: "Wishlist сдан",
      pendingBadge: "Ожидается",
      viewProfileButton: "Профиль и дашборд",
      myDashboardBadge: "Ваш профиль",
      adminBadge: "Администратор",
    },
    profile: {
      eyebrow: "Личный профиль и дашборд",
      guestTitle: "Войдите для управления профилем",
      guestDescription:
        "Войдите под своим именем, чтобы загрузить фото профиля, обновить информацию и подать Wishlist.",
      loginButton: "Выбрать имя и войти",
      dashboardTitle: "Личный дашборд",
      editProfileTitle: "Фото профиля и информация",
      avatarLabel: "Фото профиля (Storage)",
      bioLabel: "О себе",
      favoriteNoteLabel: "Предпочтения и интересы",
      saveProfileButton: "Сохранить профиль",
      profileSavedToast: "Профиль успешно обновлён!",
      myWishlistSummaryTitle: "Статус моего Wishlist",
      openWishlistButton: "Управлять Wishlist",
      openAdminButton: "Открыть панель администратора",
      uploadedMemoriesTitle: "Загруженные фото воспоминаний",
    },
    wishlist: {
      eyebrow: "Тайный выбор · 1 подарок",
      title: "Wishlist — Личное желание",
      subtitle:
        "Каждый участник выбирает 1 подарок с фото до 30 декабря 2026 года. До 31 декабря всё строго скрыто.",
      deadlineOpenBadge: "Редактирование открыто до 30 декабря 2026",
      deadlineLockedBadge: "Срок 30 декабря истёк — редактирование заблокировано",
      privacyBanner:
        "Строгая конфиденциальность: до 31 декабря ваше желание видит только ваш Тайный Санта.",
      guestTitle: "Войдите, чтобы добавить свой Wishlist",
      guestDescription:
        "Ниже виден только статус сдачи. Войдите под своим именем, чтобы выбрать 1 подарок.",
      formTitleCreate: "Выбрать 1 подарок",
      formTitleEdit: "Редактировать свой подарок",
      oneGiftRuleNote:
        "Кнопка сохранения активируется только после загрузки фотографии подарка.",
      giftTitleLabel: "Название подарка (обязательно)",
      giftTitlePlaceholder: "Например, Классические наручные часы",
      giftNoteLabel: "Пояснение (необязательно)",
      giftNotePlaceholder: "Цвет, размер или модель...",
      giftImageLabel: "Фото подарка (обязательно — в Storage)",
      uploadRequiredHint: "Загрузите фото, чтобы активировать кнопку отправки.",
      submitButton: "Сохранить Wishlist",
      updateButton: "Сохранить изменения",
      deleteButton: "Удалить Wishlist",
      savedToast: "Wishlist успешно сохранён!",
      deletedToast: "Wishlist удалён.",
      familyStatusTitle: "Статус сдачи по семье (подарки скрыты)",
      submittedStatus: "Сдано",
      pendingStatus: "Не сдано",
    },
    reveal: {
      eyebrow: "31 декабря 2026 · Главный Reveal",
      title: "Reveal — Волшебное открытие подарков",
      subtitle:
        "Ровно 31 декабря 2026 года желание и подарок Санты откроются рядом для всех одновременно.",
      lockedBannerTitle: "Подарки запечатаны до 31 декабря 2026",
      lockedBannerDescription:
        "Сервер контролирует время открытия. В 00:00 31 декабря (Ташкент) все 6 коробок станут доступны одновременно.",
      unlockedBannerTitle: "Новогодний Reveal открыт!",
      unlockedBannerDescription:
        "Открывайте коробки по очереди и сравнивайте желание с подарком Тайного Санты!",
      openBoxButton: "Открыть коробку",
      openedBadge: "Открыто",
      wishedSideTitle: "Выбранное желание (Wishlist)",
      adminSideTitle: "Подарок от Тайного Санты",
      noWishlistText: "Wishlist не был подан",
      noAdminGiftText: "Подарок ещё не добавлен",
      boxOpenedToast: "Поздравляем! Подарок торжественно открыт!",
      sealedUntilLabel: "Откроется 31 декабря 2026 года",
    },
    memories: {
      eyebrow: "Семейный альбом · Воспоминания",
      title: "Галерея новогодних воспоминаний",
      subtitle:
        "Каждый член семьи может загружать и сохранять общие фотографии праздника.",
      uploadTitle: "Загрузить новое фото",
      captionLabel: "Подпись к фото",
      captionPlaceholder: "Например, Украшаем новогоднюю ёлку всей семьёй...",
      photoLabel: "Фотография (Storage)",
      publishButton: "Сохранить в альбом",
      publishedToast: "Фото добавлено в воспоминания!",
      deletedToast: "Фото удалено.",
      emptyTitle: "Пока нет фотографий",
      emptyDescription: "Загрузите первое семейное праздничное фото!",
      loginToUpload: "Войдите, чтобы загрузить фото",
    },
    footer: {
      tagline:
        "MY FAMILY — семейное тепло, тайные подарки и незабываемые новогодние воспоминания.",
      traditionNote: "Emerald & Gold · Семейная коллекция 2026–2027",
    },
  },
  en: {
    brand: {
      name: "MY FAMILY",
      subtitle: "Family New Year Gifting Platform",
      seasonBadge: "New Year · 2026–2027",
    },
    nav: {
      home: "Home",
      wishlist: "Wishlist",
      reveal: "Reveal",
      family: "Family",
      memories: "Memories",
      admin: "Admin",
      profile: "Profile",
      login: "Sign In",
      logout: "Sign Out",
      effectsOn: "Snow & lights on",
      effectsOff: "Snow & lights off",
    },
    music: {
      promptTitle: "Play Magical Christmas Music?",
      promptDescription:
        "Gentle holiday music continues seamlessly as you browse every page.",
      acceptButton: "Enable Music",
      declineButton: "Not Now",
      play: "Play",
      pause: "Pause",
      mute: "Mute",
      unmute: "Unmute",
      volume: "Volume",
      nowPlaying: "Festive melody playing",
      pausedLabel: "Music paused",
      controlsAria: "Holiday music controls",
    },
    home: {
      eyebrow: "Family Holiday Magic · Emerald & Gold",
      heroTitlePrefix: "Share ",
      heroTitleGold: "secret & unforgettable",
      heroTitleSuffix: " New Year gifts with your family",
      heroDescription:
        "MY FAMILY is a luxury gifting platform for your 6 family members. Each member submits 1 wished gift with a photo before December 30, every wish stays hidden until December 31, and all gifts unlock together.",
      ctaWishlist: "Open Wishlist",
      ctaReveal: "Dec 31 Reveal",
      ctaFamily: "Family Profiles",
      ctaLogin: "Sign In by Name",
      celebrationCardTag: "December 31 · 2026",
      celebrationCardTitle: "Secret wishes meet real surprises",
      celebrationCardMeta:
        "Wishlist privacy is enforced at the server and database layer: until Dec 31, only you and your Secret Santa can see your wish.",
      countdownTitle: "Countdown to December 31 Reveal",
      countdownSubtitle:
        "On Dec 31, 2026 at 00:00 (Tashkent time), all gifts unlock simultaneously for the whole family",
      countdownCelebrationReady:
        "Reveal Time Is Here! All gifts are unlocked — Happy New Year!",
      days: "Days",
      hours: "Hours",
      minutes: "Minutes",
      seconds: "Seconds",
      hubTitle: "Core Sections",
      hubSubtitle:
        "Jump straight to Family profiles, your private Wishlist, and the December 31 Reveal.",
      hubCards: {
        wishlist: {
          badge: "1 Gift · Until Dec 30",
          title: "Wishlist",
          description:
            "Submit 1 gift title and photo. Editable until Dec 30, and hidden from everyone until Dec 31.",
          action: "Open Wishlist",
        },
        reveal: {
          badge: "Dec 31, 2026",
          title: "Reveal",
          description:
            "Everything unlocks simultaneously at midnight: see each member’s wished gift side-by-side with the Secret Santa gift.",
          action: "Go to Reveal",
        },
        family: {
          badge: "6 Family Members",
          title: "Family",
          description:
            "Profiles & dashboards for Adamla Baxodirxon, Oyimla Kamolaxon, Buvimla Saidaxon, Akamla Abduraxmon, Usmonxon, and XADICHAXON.",
          action: "View Family",
        },
      },
      howItWorksEyebrow: "5 Simple Steps",
      howItWorksTitle: "How MY FAMILY Works",
      howItWorksSubtitle:
        "From secure name-based sign-in to the December 31 Reveal and shared family memories.",
      steps: [
        {
          number: "01",
          title: "Sign in with your name",
          description:
            "Tap your name among the 6 family members to sign in.",
          actionLabel: "Sign In",
          href: "/login",
        },
        {
          number: "02",
          title: "Submit 1 wished gift",
          description:
            "Upload 1 gift title and image before December 30, 2026. Editing locks automatically after Dec 30.",
          actionLabel: "Fill Wishlist",
          href: "/wishlist",
        },
        {
          number: "03",
          title: "Secret Santa prepares a gift",
          description:
            "Everyone secretly draws one person, sees their wishlist and notes the gift.",
          actionLabel: "Secret Santa",
          href: "/santa",
        },
        {
          number: "04",
          title: "Strict secrecy until Dec 31",
          description:
            "Server and database guards ensure no API or user can peek at wishlists before Dec 31.",
          actionLabel: "Reveal Status",
          href: "/reveal",
        },
        {
          number: "05",
          title: "Simultaneous Reveal & Memories",
          description:
            "On Dec 31, unwrap gifts side-by-side and upload celebration photos into Memories.",
          actionLabel: "Memories",
          href: "/memories",
        },
      ],
    },
    auth: {
      eyebrow: "Secure Family Sign-In",
      title: "Select your name to sign in",
      subtitle:
        "Tap your own name. Signing in as someone else spoils the surprise.",
      selectMemberLabel: "1. Select Family Member",
      submitButton: "Sign In",
      adminBadge: "Administrator",
      alreadySignedIn: "You are currently signed in as {name}.",
      goToProfile: "Go to Profile & Dashboard",
      loggedInToast: "Signed in as {name}!",
      loggedOutToast: "You have signed out.",
    },
    family: {
      eyebrow: "Family Circle · 6 Members",
      title: "Family — Profiles & Dashboards",
      subtitle:
        "Individual profiles for all 6 family members and live wishlist submission progress.",
      submittedBadge: "Wishlist Submitted",
      pendingBadge: "Pending",
      viewProfileButton: "Profile & Dashboard",
      myDashboardBadge: "Your Profile",
      adminBadge: "Administrator",
    },
    profile: {
      eyebrow: "Personal Profile & Dashboard",
      guestTitle: "Sign in to access your dashboard",
      guestDescription:
        "Select your name at sign-in to upload your avatar, edit bio details, and manage your wishlist.",
      loginButton: "Sign In by Name",
      dashboardTitle: "Personal Dashboard",
      editProfileTitle: "Edit Profile Photo & Details",
      avatarLabel: "Profile Avatar (Storage Upload)",
      bioLabel: "About Me",
      favoriteNoteLabel: "Gift Tastes & Interests",
      saveProfileButton: "Save Profile",
      profileSavedToast: "Profile details saved!",
      myWishlistSummaryTitle: "My Wishlist Status",
      openWishlistButton: "Manage Wishlist",
      openAdminButton: "Open Admin Panel",
      uploadedMemoriesTitle: "Uploaded Memory Photos",
    },
    wishlist: {
      eyebrow: "Secret Gift Choice · 1 Gift Max",
      title: "Wishlist — Personal Gift Choice",
      subtitle:
        "Each member chooses 1 gift with a required photo until Dec 30, 2026. Everything stays hidden until Dec 31.",
      deadlineOpenBadge: "Editing open until Dec 30, 2026",
      deadlineLockedBadge: "Dec 30 deadline passed — Editing locked",
      privacyBanner:
        "Strict Privacy: before Dec 31, other members’ wishes are visible only to their Secret Santa.",
      guestTitle: "Sign in with your name to submit a wishlist",
      guestDescription:
        "Family submission statuses are shown below without revealing any gifts.",
      formTitleCreate: "Choose Your 1 Gift",
      formTitleEdit: "Edit Your Chosen Gift",
      oneGiftRuleNote:
        "Only 1 gift per member. Submit remains disabled until an image is uploaded.",
      giftTitleLabel: "Gift Name (required)",
      giftTitlePlaceholder: "e.g., Classic Wristwatch or Cashmere Scarf",
      giftNoteLabel: "Optional Note",
      giftNotePlaceholder: "Color, size, or preferred details...",
      giftImageLabel: "Gift Image (required — Storage Upload)",
      uploadRequiredHint: "Upload an image to enable Submit.",
      submitButton: "Save Wishlist",
      updateButton: "Save Changes",
      deleteButton: "Delete Wishlist",
      savedToast: "Wishlist saved!",
      deletedToast: "Wishlist deleted.",
      familyStatusTitle: "Family Submission Status (Gifts Hidden)",
      submittedStatus: "Submitted",
      pendingStatus: "Not submitted",
    },
    reveal: {
      eyebrow: "December 31, 2026 · Grand Reveal",
      title: "Reveal — Magical Gift Opening",
      subtitle:
        "Controlled by the server clock: at Dec 31 midnight, every wished gift and Secret Santa gift unlock simultaneously side-by-side.",
      lockedBannerTitle: "Gifts Sealed Until December 31, 2026",
      lockedBannerDescription:
        "The server enforces the reveal date. All 6 boxes unlock at once when December 31, 2026 arrives.",
      unlockedBannerTitle: "New Year Reveal Unlocked!",
      unlockedBannerDescription:
        "Open each family member’s box to see their wished gift alongside the Secret Santa gift!",
      openBoxButton: "Open Gift Box",
      openedBadge: "Opened",
      wishedSideTitle: "Wished Gift (Wishlist)",
      adminSideTitle: "Secret Santa gift",
      noWishlistText: "No wishlist submitted",
      noAdminGiftText: "Santa gift not added yet",
      boxOpenedToast: "Congratulations! Gift box opened!",
      sealedUntilLabel: "Unlocks on December 31, 2026",
    },
    memories: {
      eyebrow: "Family Album · Memories",
      title: "New Year Memories Gallery",
      subtitle:
        "Every family member can upload and preserve cherished holiday photos here.",
      uploadTitle: "Upload a Memory Photo",
      captionLabel: "Photo Caption",
      captionPlaceholder: "e.g., Decorating the tree together...",
      photoLabel: "Photo File (Storage Upload)",
      publishButton: "Save Memory",
      publishedToast: "Photo saved to Memories!",
      deletedToast: "Memory deleted.",
      emptyTitle: "No memory photos yet",
      emptyDescription: "Be the first to upload a festive family photo!",
      loginToUpload: "Sign in to upload a photo",
    },
    footer: {
      tagline:
        "MY FAMILY — warm traditions, secret gifts, and unforgettable New Year memories.",
      traditionNote: "Emerald & Gold · 2026–2027 Family Edition",
    },
  },
};

export function getMessages(locale: Locale = "uz"): AppMessages {
  return MESSAGES[locale] ?? MESSAGES.uz;
}
