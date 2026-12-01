import {
  DistrictId,
  GangId,
  Language,
  MissionCategory,
  MissionId,
  StoreItemId,
  TimeOfDay,
  VehicleType,
  WeaponId,
} from './types';

export interface Translations {
  title: string;
  subtitle: string;
  play: string;
  resume: string;
  restart: string;
  resetSave: string;
  controlsHintDesktop: string;
  controlsHintMobile: string;
  languageLabel: string;
  cashLabel: string;
  healthLabel: string;
  armorLabel: string;
  wantedLabel: string;
  evadingLabel: string;
  speedUnit: string;
  onFoot: string;
  crouching: string;
  reloading: string;
  enterCarPrompt: string;
  exitCarPrompt: string;
  cafePrompt: string;
  garagePrompt: string;
  weaponShopPrompt: string;
  gasPrompt: string;
  policeStationPrompt: string;
  casinoPrompt: string;
  hospitalPrompt: string;
  storePrompt: string;
  courthousePrompt: string;
  intelPrompt: string;
  dockPrompt: string;
  missionPrompt: string;
  missionsTitle: string;
  garageTitle: string;
  weaponShopTitle: string;
  storeTitle: string;
  storeSubtitle: string;
  buyItemBtn: string;
  stealItemBtn: string;
  useItemBtn: string;
  inBagLabel: string;
  repeatableTag: string;
  bagBtnLabel: string;
  fireMissileBtn: string;
  fireCannonBtn: string;
  casinoTitle: string;
  casinoSubtitle: string;
  casinoSpinBtn: string;
  casinoBlackjackBtn: string;
  casinoBetLabel: string;
  controlsTitle: string;
  startMission: string;
  replayMission: string;
  abortMission: string;
  completedTag: string;
  activeTag: string;
  lockedMission: string;
  unlockRequirement: string;
  rewardLabel: string;
  unlockAndDrive: string;
  spawnVehicle: string;
  owned: string;
  buyWeapon: string;
  buyAmmo: string;
  equipWeapon: string;
  equippedTag: string;
  ammoLabel: string;
  damageLabel: string;
  rangeLabel: string;
  progressLabel: string;
  cityMapTitle: string;
  mapBtnLabel: string;
  mapHint: string;
  clearPin: string;
  altitudeUnit: string;
  repairVehicleBtn: string;
  helipadLabel: string;
  gangTerritoryLabel: string;
  gangHostileTag: string;
  close: string;
  hideHud: string;
  showHud: string;
  muteAudio: string;
  unmuteAudio: string;
  pause: string;
  touchModeOn: string;
  touchModeOff: string;
  bustedTitle: string;
  bustedDesc: string;
  respawnBtn: string;
  timeOfDayLabels: Record<TimeOfDay, string>;
  districts: Record<DistrictId, string>;
  gangs: Record<GangId, string>;
  vehicles: Record<VehicleType, { name: string; desc: string }>;
  weapons: Record<WeaponId, { name: string; desc: string }>;
  storeItems: Record<StoreItemId, { name: string; desc: string }>;
  missionCategories: Record<MissionCategory, string>;
  missions: Record<
    MissionId,
    {
      title: string;
      brief: string;
    }
  >;
  controlsList: { key: string; action: string }[];
  webglLostMsg: string;
}

export const I18N: Record<Language, Translations> = {
  ar: {
    title: 'شوارع بيروت',
    subtitle:
      'عالم مفتوح ثلاثي الأبعاد: الحمرا، وسط بيروت، الكورنيش، المارينا، مركز الشرطة والجبل',
    play: 'ابدأ اللعب',
    resume: 'متابعة اللعب',
    restart: 'إعادة ضبط الموقع',
    resetSave: 'مسح التقدم المحفوظ',
    controlsHintDesktop:
      'WASD حركة/قيادة · E دخول/خروج السيارة · F دخول المتاجر والتفاعل · كليك يمين تصويب · كليك يسار إطلاق · T توقيت',
    controlsHintMobile:
      'عصا اليسار للمشي · عند ركوب السيارة تظهر أزرار المقود والبنزين والفرامل والرجوع تلقائياً',
    languageLabel: 'EN',
    cashLabel: 'الرصيد',
    healthLabel: 'الطاقة',
    armorLabel: 'الدرع',
    wantedLabel: 'مطلوب',
    evadingLabel: 'جارٍ الهروب',
    speedUnit: 'كم/س',
    onFoot: 'سيراً',
    crouching: 'منحنٍ',
    reloading: 'تلقيم...',
    enterCarPrompt: 'اضغط E لركوب المركبة',
    exitCarPrompt: 'اضغط E للنزول من المركبة',
    cafePrompt: 'اضغط F: قهوة ومنقوشة ($15)',
    garagePrompt: 'اضغط F: فتح معرض السيارات',
    weaponShopPrompt: 'اضغط F: شراء الأسلحة والذخيرة',
    gasPrompt: 'اضغط F: صيانة وتعبئة وقود ($25)',
    policeStationPrompt: 'اضغط F: مكتب الاستقبال - مركز الشرطة',
    casinoPrompt: 'اضغط F: دخول قاعة ألعاب الكازينو',
    hospitalPrompt: 'اضغط F: علاج الطوارئ في المستشفى ($20)',
    storePrompt: 'اضغط F: دخول السوبرماركت (شراء أو سرقة)',
    courthousePrompt: 'اضغط F: دخول قاعة قصر العدل الجبلي',
    intelPrompt: 'اضغط F: استطلاع مقر المخابرات',
    dockPrompt: 'اضغط E لركوب القارب من الرصيف',
    missionPrompt: 'اضغط F: بدء المهمة',
    missionsTitle: 'المهام والسرقات',
    garageTitle: 'معرض السيارات',
    weaponShopTitle: 'متجر الأسلحة',
    storeTitle: 'السوبرماركت والحقيبة',
    storeSubtitle: 'اشترِ الطعام والإسعافات والدروع أو استولِ عليها (تنبيه: السرقة تستدعي الشرطة!)',
    buyItemBtn: 'شراء',
    stealItemBtn: 'سرقة!',
    useItemBtn: 'استخدام',
    inBagLabel: 'بالحقيبة',
    repeatableTag: 'متكررة',
    bagBtnLabel: 'المتجر',
    fireMissileBtn: 'صاروخ',
    fireCannonBtn: 'قذيفة',
    casinoTitle: 'كازينو بيروت الكبير',
    casinoSubtitle: 'جرّب حظك بألعاب الكازينو الافتراضية باستخدام رصيد اللعبة فقط',
    casinoSpinBtn: 'تدوير الروليت',
    casinoBlackjackBtn: 'سحب أوراق 21',
    casinoBetLabel: 'قيمة الرهان',
    controlsTitle: 'التحكم والإعدادات',
    startMission: 'بدء المهمة',
    replayMission: 'إعادة المهمة',
    abortMission: 'إلغاء المهمة',
    completedTag: 'مكتملة',
    activeTag: 'جارية',
    lockedMission: 'مغلقة',
    unlockRequirement: 'أتمم مهام سابقة للفتح',
    rewardLabel: 'المكافأة',
    unlockAndDrive: 'شراء واستدعاء',
    spawnVehicle: 'استدعاء السيارة',
    owned: 'مملوكة',
    buyWeapon: 'شراء السلاح',
    buyAmmo: 'شراء ذخيرة',
    equipWeapon: 'تجهيز',
    equippedTag: 'مجهّز',
    ammoLabel: 'الذخيرة',
    damageLabel: 'الضرر',
    rangeLabel: 'المدى',
    progressLabel: 'التقدم',
    cityMapTitle: 'خريطة مدينة بيروت التفاعلية',
    mapBtnLabel: 'الخريطة',
    mapHint: 'اضغط في أي مكان على الخريطة لوضع علامة وجهة وتتبع المسار إليها',
    clearPin: 'مسح الوجهة',
    altitudeUnit: 'م ارتفاع',
    repairVehicleBtn: 'إصلاح المركبة الحالية ($35)',
    helipadLabel: 'مهبط هليكوبتر',
    gangTerritoryLabel: 'منطقة نفوذ',
    gangHostileTag: 'معادية!',
    close: 'إغلاق',
    hideHud: 'إخفاء الواجهة',
    showHud: 'إظهار الواجهة',
    muteAudio: 'كتم الصوت',
    unmuteAudio: 'تشغيل الصوت',
    pause: 'القائمة',
    touchModeOn: 'أزرار اللمس: مفعّلة',
    touchModeOff: 'أزرار اللمس: تلقائي',
    bustedTitle: 'تم نقلك إلى المستشفى',
    bustedDesc:
      'تم إسعافك وعلاجك في مستشفى بيروت الطبي (-$75). أسلحتك وممتلكاتك ومهامك محفوظة.',
    respawnBtn: 'الخروج من المستشفى',
    timeOfDayLabels: {
      sunrise: 'شروق',
      day: 'نهار',
      sunset: 'غروب',
      night: 'ليل',
    },
    districts: {
      hamra: 'شارع الحمرا',
      downtown: 'وسط بيروت',
      corniche: 'الكورنيش والروشة',
      residential: 'الأشرفية والجميزة',
      mountain: 'طريق الجبل والمطل',
      marina: 'مارينا بيروت',
      verdun: 'فردان وبادارو',
      bridge: 'الجسر الكبير المعلّق',
      jounieh: 'مدينة جونيه الساحلية',
      casino: 'حي الكازينو الكبير',
      airport: 'مطار بيروت الدولي',
      beach: 'شاطئ الرملة البيضاء',
      prison: 'السجن المركزي',
      military_base: 'القاعدة الجوية العسكرية',
      hospital: 'مستشفى بيروت الطبي',
      courthouse: 'قصر العدل الجبلي',
      mountain_homes: 'بيوت وفيلات الجبل',
      harbor: 'المرفأ وخليج السفن',
      intel_hq: 'مقر الاستخبارات والمخابرات',
    },
    gangs: {
      marina_syndicate: 'عصابة المرفأ الحمراء',
      corniche_wolves: 'ذئاب الكورنيش',
      east_falcons: 'صقور الأشرفية',
    },
    vehicles: {
      service_taxi: {
        name: 'سرفيس بيروت الكلاسيكي',
        desc: 'سيارة أجرة بيروتية متينة وموثوقة في كل الزحمة.',
      },
      city_compact: {
        name: 'هاتشباك المدينة',
        desc: 'سريعة المناورة ومثالية لأزقة الحمرا والجميزة الضيقة.',
      },
      sport_coupe: {
        name: 'كوبيه الكورنيش الرياضية',
        desc: 'انطلاقة نارية وانجراف سلس على الواجهة البحرية.',
      },
      ferrari_gt: {
        name: 'فيراري 488 السريعة',
        desc: 'سيارة خارقة حمراء بمحرك وسطي وتماسك فائق على شوارع بيروت.',
      },
      lamborghini_v12: {
        name: 'لامبورغيني أفينتادور V12',
        desc: 'أسرع سوبركار في المدينة بتصميم هجومي وجناح خلفي رياضي.',
      },
      porsche_911: {
        name: 'بورش 911 توربو',
        desc: 'انسيابية ألمانية فاخرة وتسارع خاطف عبر الكورنيش والجبل.',
      },
      mountain_suv: {
        name: 'دفع رباعي جبلي',
        desc: 'هيكل صلب وعزم قوي لصعود طرقات الجبل والمنحدرات.',
      },
      sport_bike: {
        name: 'دراجة نارية رياضية R1',
        desc: 'دراجة سريعة برشاقة عالية وميلان حاد عند المنعطفات.',
      },
      cruiser_moto: {
        name: 'دراجة كروزر كلاسيك',
        desc: 'دراجة نارية مريحة وأنيقة لجولات الكورنيش والشاطئ.',
      },
      police_moto: {
        name: 'دراجة دورية قوى الأمن',
        desc: 'دراجة اعتراض سريعة للشرطة مزودة بأضواء وصفارات طوارئ.',
      },
      police_cruiser: {
        name: 'دورية قوى الأمن',
        desc: 'سيارة مطاردة سريعة مجهزة بصفارات الإنذار.',
      },
      tactical_swat: {
        name: 'مدرعة التدخل السريع',
        desc: 'مركبة تكتيكية ثقيلة لمستوى الخطر الخامس.',
      },
      military_jeep: {
        name: 'همفي عسكرية 4x4',
        desc: 'مركبة ميدانية مدرعة للقاعدة العسكرية والطرق الوعرة.',
      },
      military_apc: {
        name: 'ناقلة جنود مدرعة',
        desc: 'مدرعة عسكرية ثقيلة بصفائح فولاذية ومقاومة عالية للرصاص.',
      },
      helicopter: {
        name: 'هليكوبتر الأرز الجوية',
        desc: 'مروحية سريعة للإقلاع العمودي والتحليق فوق سماء بيروت والجبل.',
      },
      ambulance: {
        name: 'سيارة إسعاف بيروت',
        desc: 'مركبة طوارئ مجهزة بأضواء الإنقاذ والاستجابة السريعة.',
      },
      speedboat: {
        name: 'زورق سريع بحري',
        desc: 'قارب سريع لقطع خليج بيروت وجونيه والسباقات البحرية.',
      },
      yacht_ship: {
        name: 'يخت ساحلي فاخر',
        desc: 'سفينة سياحية كبيرة بمقصورة قيادة وسطح واسع للإبحار.',
      },
      cargo_boat: {
        name: 'سفينة المرفأ التجارية',
        desc: 'سفينة نقل بحرية متينة تبحر بين مرفأ بيروت وجونيه.',
      },
      fighter_jet: {
        name: 'مقاتلة حربية نفاثة',
        desc: 'طائرة مقاتلة أسرع من الصوت مزودة بصواريخ جو-أرض.',
      },
      tank: {
        name: 'دبابة قتالية ثقيلة',
        desc: 'دبابة مدرعة ببرج دوار ومدفع عيار ثقيل لاختراق الحصار.',
      },
    },
    weapons: {
      unarmed: {
        name: 'بدون سلاح',
        desc: 'التنقل بحرية دون لفت انتباه الدوريات.',
      },
      pistol: {
        name: 'مسدس 9 ملم',
        desc: 'خفيف ودقيق، مخزن 12 طلقة مثالي للاشتباكات القريبة.',
      },
      shotgun: {
        name: 'بندقية خرطوش',
        desc: 'قوة إيقاف هائلة في المسافات القصيرة ضد المطاردين.',
      },
      smg: {
        name: 'رشاش MP5 تكتيكي',
        desc: 'معدل إطلاق سريع وثابت، مخزن 25 طلقة للاشتباك الحضري.',
      },
      rifle: {
        name: 'بندقية هجومية M4',
        desc: 'إطلاق آلي قوي ومدى بعيد لمواجهات الـ 5 نجوم.',
      },
    },
    storeItems: {
      manoushe: {
        name: 'منقوشة وعصير طازج',
        desc: 'تستعيد +35 صحة و+50 لياقة فوراً.',
      },
      energy_drink: {
        name: 'مشروب طاقة بيروتي',
        desc: 'يرفع اللياقة +100% ويعيد +15 صحة.',
      },
      medkit: {
        name: 'حقيبة إسعافات أولية',
        desc: 'تعالج +85 صحة بالكامل أثناء القتال.',
      },
      kevlar_vest: {
        name: 'سترة كيفلر واقية للرصاص',
        desc: 'تمنح +100 درع يمتص الضرر قبل الصحة.',
      },
      luxury_watch: {
        name: 'ساعة فاخرة (بضاعة ثمينة)',
        desc: 'بضاعة متجر ثمينة يمكن بيعها أو الاستيلاء عليها.',
      },
    },
    missionCategories: {
      story: 'قصة',
      delivery: 'توصيل',
      race: 'سباق',
      driving: 'قيادة',
      robbery: 'سرقة',
      chase: 'مطاردة',
      collect: 'تجميع',
      gang: 'عصابات',
      theft: 'سطو',
      survival: 'صمود',
      special: 'خاصة',
      side: 'جانبية',
    },
    missions: {
      hamra_express: {
        title: 'توصيلة الحمرا السريعة',
        brief:
          'انقل المخططات من مقهى الحمرا إلى برج الساعة في وسط بيروت قبل انتهاء الوقت.',
      },
      corniche_sprint: {
        title: 'سباق غروب الكورنيش',
        brief:
          'تحدَّ منافسك على طول الكورنيش البحري وصولاً إلى صخرة الروشة والعودة إلى المارينا.',
      },
      service_hustle: {
        title: 'مشوار السرفيس اليومي',
        brief:
          'وصّل الركاب بين الحمرا والكورنيش والأشرفية والمارينا واكسب أجرة مضاعفة.',
      },
      beirut_collectors: {
        title: 'جمع الحقائب السرية في بيروت',
        brief:
          'ابحث واجمع 5 حقائب مفقودة موزعة بين الحديقة والكورنيش ووسط البلد والمارينا والأشرفية.',
      },
      mountain_climb: {
        title: 'صعود طريق الجبل',
        brief:
          'شق طريقك صعوداً عبر المنعطفات الجبلية وصولاً إلى مطل بيروت البانورامي.',
      },
      downtown_heist: {
        title: 'عملية خزنة وسط البلد',
        brief:
          'نفّذ عملية سرقة خزنة وسط بيروت الوهمية ثم اهرب من مطاردة 3 نجوم إلى ملاذ الأشرفية.',
      },
      marina_recovery: {
        title: 'استرداد الكوبيه من المارينا',
        brief:
          'توجّه إلى مارينا بيروت، واجه المسلحين، واستعد السيارة إلى مرآب الحمرا.',
      },
      gang_marina_clash: {
        title: 'مواجهة عصابة المرفأ الحمراء',
        brief:
          'اقتحم معقل عصابة المرفأ شمال المارينا واهرب عبر مهبط الهليكوبتر نحو الحمرا.',
      },
      gang_achrafieh_raid: {
        title: 'نزاع عصابات الأشرفية والروشة',
        brief:
          'استعد حقائب النفوذ من صقور الأشرفية وذئاب الكورنيش ثم حلّق إلى مطل الجبل.',
      },
      supercar_grand_tour: {
        title: 'سباق السوبركار الكبير في بيروت',
        brief:
          'جولة سرعة كبرى من فردان على الطريق السريع الدائري حتى سوليدير وبرج الساعة.',
      },
      five_star_heat: {
        title: 'جحيم الخمس نجوم',
        brief:
          'تحدّي البقاء الأصعب! اخترق طوق القوة الخاصة من وسط البلد حتى مطل الجبل.',
      },
      beirut_finale: {
        title: 'الهروب الكبير — مفاتيح بيروت',
        brief:
          'العملية الختامية: استلم الشحنة من خزنة المارينا وانطلق عبر الكورنيش والجبل.',
      },
      bridge_jounieh_run: {
        title: 'سباق الجسر الكبير إلى جونيه',
        brief:
          'انطلق بسيارتك من المارينا واعبر الجسر المعلّق نحو المدينة الثانية وكازينو بيروت.',
      },
      casino_vip_escape: {
        title: 'سرقة خزنة كازينو بيروت',
        brief:
          'تسلل إلى قاعة الكازينو الكبرى واهرب عبر الجسر المعلّق ومروحيات المطاردة نحو الحمرا.',
      },
      airport_skyline_op: {
        title: 'عملية مدرج مطار بيروت الدولي',
        brief:
          'استعد شحنة الطائرة من مدرج المطار وحلّق بالهليكوبتر فوق الخليج نحو جونيه.',
      },
      beach_moto_rush: {
        title: 'سباق دراجات شاطئ الرملة البيضاء',
        brief:
          'انطلق بالدراجة النارية أو السيارة السريعة على طريق الشاطئ والكورنيش.',
      },
      prison_perimeter_break: {
        title: 'اختراق طوق السجن المركزي',
        brief:
          'ادخل باحة السجن المركزي واستعد الملف السري ثم اهرب من الحراس والدوريات.',
      },
      military_jet_intel: {
        title: 'مهمة استخبارات المقاتلات الحربية',
        brief:
          'تسلّل إلى حظائر القاعدة الجوية العسكرية واستولِ على بيانات المقاتلات واهرب عبر الجسر.',
      },
      hospital_emergency_run: {
        title: 'استجابة طوارئ المستشفى السريعة',
        brief:
          'انقل المصاب من الحمرا والكورنيش إلى قسم الطوارئ في مستشفى بيروت الطبي (مهمة متكررة).',
      },
      supermarket_supply_run: {
        title: 'توصيل بضائع السوبرماركت',
        brief:
          'أوصل شحنة البضائع بين سوبرماركت الحمرا ووسط البلد وجونيه واكسب مكافأة سريعة.',
      },
      store_heist_escape: {
        title: 'سطو متجر الحمرا والهروب',
        brief:
          'اسرق صندوق السوبرماركت واهرب سريعاً من استنفار الدوريات في الشوارع.',
      },
      courthouse_evidence_op: {
        title: 'عملية وثائق قصر العدل الجبلي',
        brief:
          'تسلل إلى قاعة المحكمة في الجبل وسلّم الأدلة السرية إلى مقر الاستخبارات الرئيسي.',
      },
      mountain_villas_patrol: {
        title: 'جولة توصيل بيوت الجبل',
        brief:
          'قم بجولة قيادة متصلة بين بيوت وفيلات الجبل الأربع على المرتفعات الشرقية.',
      },
      harbor_smuggler_chase: {
        title: 'مطاردة قوارب المرفأ السريعة',
        brief:
          'أبحر بزورق سريع من مرفأ بيروت واعترض الشحنة البحرية قرب رصيف جونيه.',
      },
      bay_yacht_delivery: {
        title: 'رحلة اليخت الساحلية في الخليج',
        brief:
          'أبحر باليخت أو السفينة بين مرفأ بيروت ورصيف جونيه وشاطئ الرملة البيضاء.',
      },
      fighter_jet_airstrike: {
        title: 'طلعة المقاتلة النفاثة والصواريخ',
        brief:
          'أقلع بالمقاتلة الحربية من المدرج العسكري وأطلق الصواريخ فوق الخليج ثم اهبط بالمطار.',
      },
      sky_recon_patrol: {
        title: 'دورية الاستطلاع الجوي السريعة',
        brief:
          'حلّق بالمقاتلة النفاثة فوق بيروت وجونيه في دورية استطلاعية متكررة.',
      },
      tank_armor_assault: {
        title: 'اقتحام الدبابة المدرعة (5 نجوم)',
        brief:
          'قُد الدبابة القتالية من القاعدة العسكرية ودمّر حواجز المطاردة حتى مقر الاستخبارات.',
      },
      intel_hq_breach: {
        title: 'اختراق مقر الاستخبارات الرئيسي',
        brief:
          'احصل على القرص المشفّر من قاعة المخابرات وأوصله إلى المركز الفرعي في جونيه.',
      },
      intel_outpost_survival: {
        title: 'معركة الصمود: 60 ثانية ضد الدبابات',
        brief:
          'تحدّي صمود 5 نجوم أمام دبابات الجيش والشرطة في محيط مركز الاستخبارات.',
      },
    },
    controlsList: [
      { key: 'W A S D / الأسهم', action: 'المشي، القيادة، الإبحار، أو توجيه الطائرات' },
      { key: 'Space / C (أو Ctrl)', action: 'قفز / فرامل / صعود وهبوط الطيران' },
      { key: 'Shift', action: 'ركض / تيربو / احتراق لاحق للمقاتلة' },
      { key: 'M', action: 'فتح خريطة بيروت الكاملة وتحديد الوجهة' },
      { key: 'C', action: 'الانحناء والتخفي (على الأقدام)' },
      { key: 'كليك يمين / V', action: 'تصويب السلاح' },
      { key: 'كليك يسار / Ctrl / Space', action: 'إطلاق النار / صواريخ المقاتلة / مدفع الدبابة' },
      { key: 'R', action: 'تلقيم الذخيرة' },
      { key: '1 - 5', action: 'تبديل الأسلحة المخزنة' },
      { key: 'E', action: 'ركوب / نزول السيارات، القوارب، المروحيات، المقاتلات والدبابات' },
      { key: 'F', action: 'دخول المستشفى، السوبرماركت، المحكمة، المخابرات، المتاجر' },
      { key: 'T', action: 'تغيير الوقت (شروق / نهار / غروب / ليل)' },
    ],
    webglLostMsg: 'تمت استعادة رسوميات المتصفح — جاري متابعة المشهد.',
  },
  en: {
    title: 'Beirut Streets',
    subtitle:
      'Open-World 3D Action across Hamra, Downtown, Corniche, Police HQ & Mountain Roads',
    play: 'Start Game',
    resume: 'Resume',
    restart: 'Reset Position',
    resetSave: 'Reset Saved Progress',
    controlsHintDesktop:
      'WASD Move/Drive · E Enter/Exit Car · F Enter Shops/Use · Right-Click Aim · Left-Click Fire · T Time',
    controlsHintMobile:
      'Left Stick to Walk · Driving switches automatically to dedicated Wheel, Gas, Brake & Reverse controls',
    languageLabel: 'عربي',
    cashLabel: 'Cash',
    healthLabel: 'Health',
    armorLabel: 'Armor',
    wantedLabel: 'Wanted',
    evadingLabel: 'Evading',
    speedUnit: 'km/h',
    onFoot: 'On Foot',
    crouching: 'Crouching',
    reloading: 'Reloading...',
    enterCarPrompt: 'Press E to Board / Enter',
    exitCarPrompt: 'Press E to Exit Vehicle',
    cafePrompt: 'Press F: Coffee & Manoushe ($15)',
    garagePrompt: 'Press F: Open Beirut Garage',
    weaponShopPrompt: 'Press F: Buy Weapons & Ammo',
    gasPrompt: 'Press F: Repair & Refuel Vehicle ($25)',
    policeStationPrompt: 'Press F: Police HQ Reception',
    casinoPrompt: 'Press F: Enter Grand Casino Tables',
    hospitalPrompt: 'Press F: Hospital ER Treatment ($20)',
    storePrompt: 'Press F: Enter Supermarket (Buy / Steal)',
    courthousePrompt: 'Press F: Enter Mountain Courthouse Hall',
    intelPrompt: 'Press F: Inspect Intelligence Facility',
    dockPrompt: 'Press E to Board Boat from Pier',
    missionPrompt: 'Press F: Start Mission',
    missionsTitle: 'Missions & Collectibles',
    garageTitle: 'Beirut Garage',
    weaponShopTitle: 'Beirut Armory',
    storeTitle: 'Supermarket & Bag',
    storeSubtitle: 'Purchase supplies & armor, or steal goods (stealing triggers police pursuit!)',
    buyItemBtn: 'Buy',
    stealItemBtn: 'Steal!',
    useItemBtn: 'Use',
    inBagLabel: 'In Bag',
    repeatableTag: 'Repeatable',
    bagBtnLabel: 'Store',
    fireMissileBtn: 'Missile',
    fireCannonBtn: 'Cannon',
    casinoTitle: 'Grand Beirut Casino',
    casinoSubtitle: 'Play fictional casino wheel & 21 card draws using in-game cash only',
    casinoSpinBtn: 'Spin Roulette',
    casinoBlackjackBtn: 'Draw 21 Hand',
    casinoBetLabel: 'Wager',
    controlsTitle: 'Controls & Save',
    startMission: 'Start Mission',
    replayMission: 'Replay Mission',
    abortMission: 'Abort Mission',
    completedTag: 'Completed',
    activeTag: 'Active',
    lockedMission: 'Locked',
    unlockRequirement: 'Complete prior missions to unlock',
    rewardLabel: 'Reward',
    unlockAndDrive: 'Buy & Summon',
    spawnVehicle: 'Summon Vehicle',
    owned: 'Owned',
    buyWeapon: 'Buy Weapon',
    buyAmmo: 'Buy Ammo',
    equipWeapon: 'Equip',
    equippedTag: 'Equipped',
    ammoLabel: 'Ammo',
    damageLabel: 'Damage',
    rangeLabel: 'Range',
    progressLabel: 'Progress',
    cityMapTitle: 'Interactive Beirut City Map',
    mapBtnLabel: 'Map',
    mapHint: 'Tap anywhere on the map to place a GPS destination pin',
    clearPin: 'Clear Pin',
    altitudeUnit: 'm Alt',
    repairVehicleBtn: 'Repair Active Vehicle ($35)',
    helipadLabel: 'Helipad',
    gangTerritoryLabel: 'Turf',
    gangHostileTag: 'Hostile!',
    close: 'Close',
    hideHud: 'Hide HUD',
    showHud: 'Show HUD',
    muteAudio: 'Mute Audio',
    unmuteAudio: 'Unmute Audio',
    pause: 'Menu',
    touchModeOn: 'Touch Controls: ON',
    touchModeOff: 'Touch Controls: Auto',
    bustedTitle: 'Hospitalized at Beirut ER',
    bustedDesc:
      'Treated and discharged at Beirut Medical Center (-$75 fee). Your gear, vehicles, and mission progress are saved.',
    respawnBtn: 'Exit Hospital ER',
    timeOfDayLabels: {
      sunrise: 'Sunrise',
      day: 'Day',
      sunset: 'Sunset',
      night: 'Night',
    },
    districts: {
      hamra: 'Hamra Street',
      downtown: 'Downtown Beirut',
      corniche: 'Corniche & Raouche',
      residential: 'Achrafieh & Gemmayzeh',
      mountain: 'Mountain Road Overlook',
      marina: 'Beirut Marina',
      verdun: 'Verdun & Badaro',
      bridge: 'Grand Bay Bridge',
      jounieh: 'New Jounieh Bay',
      casino: 'Grand Casino Plaza',
      airport: 'Beirut International Airport',
      beach: 'Ramlet al-Bayda Beach',
      prison: 'Central Prison Complex',
      military_base: 'Military Airbase & Fort',
      hospital: 'Beirut Medical Center',
      courthouse: 'Mountain Courthouse',
      mountain_homes: 'Mountain Ridge Villas',
      harbor: 'Beirut Harbor & Bay',
      intel_hq: 'Intelligence Directorate',
    },
    gangs: {
      marina_syndicate: 'Red Harbor Syndicate',
      corniche_wolves: 'Corniche Wolves',
      east_falcons: 'Eastside Falcons',
    },
    vehicles: {
      service_taxi: {
        name: 'Classic Beirut Service',
        desc: 'Iconic cream & red-plate Beirut taxi built for city traffic.',
      },
      city_compact: {
        name: 'City Compact',
        desc: 'Nimble hatchback tailored for tight Hamra & Gemmayzeh alleys.',
      },
      sport_coupe: {
        name: 'Corniche Sport Coupe',
        desc: 'High-revving coupe with crisp coastal drift handling.',
      },
      ferrari_gt: {
        name: 'Ferrari 488 GT',
        desc: 'Mid-engine Italian supercar with razor-sharp cornering and blisteringly high top speed.',
      },
      lamborghini_v12: {
        name: 'Lamborghini Aventador V12',
        desc: 'Aggressive wedge flagship supercar with rear wing and explosive acceleration.',
      },
      porsche_911: {
        name: 'Porsche 911 Turbo',
        desc: 'Precision rear-engine grand tourer built for Corniche curves and mountain switchbacks.',
      },
      mountain_suv: {
        name: 'Mountain 4x4 SUV',
        desc: 'Heavy-duty chassis & high torque for steep switchbacks.',
      },
      sport_bike: {
        name: 'Superbike R1',
        desc: 'High-revving street motorcycle with sharp leaning cornering.',
      },
      cruiser_moto: {
        name: 'Beirut Coast Cruiser',
        desc: 'Classic heavy cruiser bike built for beachfront rides.',
      },
      police_moto: {
        name: 'Police Interceptor Bike',
        desc: 'Agile law-enforcement motorcycle with dual emergency strobes.',
      },
      police_cruiser: {
        name: 'Police Interceptor',
        desc: 'Fast patrol unit equipped with dual emergency sirens.',
      },
      tactical_swat: {
        name: 'Tactical Response SUV',
        desc: 'Armored 5-star special response unit built for heavy pursuit.',
      },
      military_jeep: {
        name: 'Military Humvee 4x4',
        desc: 'Rugged olive-camo tactical truck built for base patrols and off-road climbs.',
      },
      military_apc: {
        name: 'Armored Military APC',
        desc: 'Heavy-plated 6-ton military carrier with roof cupola and extreme armor.',
      },
      helicopter: {
        name: 'Cedar Sky Helicopter',
        desc: 'Agile rotorcraft for vertical takeoff and aerial Beirut traversal.',
      },
      ambulance: {
        name: 'Beirut Emergency Ambulance',
        desc: 'High-visibility medical response van with roof lightbar.',
      },
      speedboat: {
        name: 'Beirut Bay Speedboat',
        desc: 'Twin-outboard V-hull boat built for fast coastal runs.',
      },
      yacht_ship: {
        name: 'Mediterranean Yacht Cruiser',
        desc: 'Multi-deck leisure ship with upper bridge and sun deck.',
      },
      cargo_boat: {
        name: 'Harbor Freight Ship',
        desc: 'Heavy coastal vessel built to haul cargo across the bay.',
      },
      fighter_jet: {
        name: 'Supersonic Fighter Jet',
        desc: 'Military delta-wing jet armed with live air-to-ground missiles.',
      },
      tank: {
        name: 'Heavy Battle Tank',
        desc: 'Tracked armored tank with rotating turret and explosive cannon.',
      },
    },
    weapons: {
      unarmed: {
        name: 'Unarmed',
        desc: 'Move freely through Beirut without drawing police attention.',
      },
      pistol: {
        name: '9mm Sidearm',
        desc: 'Compact 12-round pistol with crisp accuracy and fast reload.',
      },
      shotgun: {
        name: 'Pump Shotgun',
        desc: 'Heavy multi-pellet close-quarters stopping power.',
      },
      smg: {
        name: 'MP5 Tactical SMG',
        desc: 'High fire-rate 25-round submachine gun for urban combat.',
      },
      rifle: {
        name: 'M4 Tactical Rifle',
        desc: 'Rapid-fire 30-round rifle built for 5-star pursuits.',
      },
    },
    storeItems: {
      manoushe: {
        name: 'Fresh Manoushe & Juice',
        desc: 'Restores +35 Health and +50 Stamina anytime.',
      },
      energy_drink: {
        name: 'Beirut Energy Drink',
        desc: 'Restores +100% Stamina and +15 Health.',
      },
      medkit: {
        name: 'Emergency Medkit',
        desc: 'Heals +85 Health immediately in combat.',
      },
      kevlar_vest: {
        name: 'Kevlar Body Armor',
        desc: 'Grants +100 Armor that absorbs damage before health.',
      },
      luxury_watch: {
        name: 'Designer Watch (Valuable)',
        desc: 'High-value retail goods stocked in Beirut shops.',
      },
    },
    missionCategories: {
      story: 'Story',
      delivery: 'Delivery',
      race: 'Race',
      driving: 'Driving',
      robbery: 'Robbery',
      chase: 'Chase',
      collect: 'Collect',
      gang: 'Gangs',
      theft: 'Theft',
      survival: 'Survival',
      special: 'Special',
      side: 'Side',
    },
    missions: {
      hamra_express: {
        title: 'Hamra Express Delivery',
        brief:
          'Deliver architectural blueprints from Hamra Café to Downtown Clock Tower before time expires.',
      },
      corniche_sprint: {
        title: 'Corniche Sunset Sprint',
        brief:
          'Race your rival south past Raouche Rocks and back north to Beirut Marina.',
      },
      service_hustle: {
        title: 'Beirut Service Hustle',
        brief:
          'Shuttle commuters between Hamra, Corniche, Achrafieh, and the Marina for stacked fares.',
      },
      beirut_collectors: {
        title: 'Beirut Secret Briefcases',
        brief:
          'Locate and collect 5 hidden briefcases across Sanayeh Park, Corniche, Downtown, Marina, and Achrafieh.',
      },
      mountain_climb: {
        title: 'Mountain Switchback Run',
        brief:
          'Power up the eastern Mountain Road switchbacks to the Panorama Overlook.',
      },
      downtown_heist: {
        title: 'Downtown Vault Heist',
        brief:
          'Hit the fictional Downtown Vault and outrun a 3-star police response to the Achrafieh safehouse.',
      },
      marina_recovery: {
        title: 'Marina Coupe Recovery',
        brief:
          'Fight past armed guards at Beirut Marina and bring the stolen coupe back to Hamra Garage.',
      },
      gang_marina_clash: {
        title: 'Harbor Syndicate Clash',
        brief:
          'Infiltrate the Red Harbor Syndicate stronghold in North Marina and escape via the helipad.',
      },
      gang_achrafieh_raid: {
        title: 'Eastside & Wolves Turf Raid',
        brief:
          'Seize briefcases from the Eastside Falcons and Corniche Wolves, then escape to the Mountain Helipad.',
      },
      supercar_grand_tour: {
        title: 'Beirut Supercar Grand Tour',
        brief:
          'High-speed circuit from Verdun along the Ring Highway up to Solidere Bay and Downtown Clock Tower.',
      },
      five_star_heat: {
        title: 'Five-Star Beirut Heat',
        brief:
          'Ultimate chase survival: break through a 5-star special response from Downtown to the Mountain Summit.',
      },
      beirut_finale: {
        title: 'Keys to Beirut Finale',
        brief:
          'High-stakes finale: grab the Marina stash and outrun the entire force up to the Mountain Overlook.',
      },
      bridge_jounieh_run: {
        title: 'Grand Bridge to Jounieh Sprint',
        brief:
          'Race across the cable-stayed bay bridge from Beirut Marina into New Jounieh and the Grand Casino.',
      },
      casino_vip_escape: {
        title: 'Grand Casino VIP Heist',
        brief:
          'Grab the VIP briefcase inside the Grand Casino hall and break back across the bridge under police chase.',
      },
      airport_skyline_op: {
        title: 'Beirut Airport Tarmac Operation',
        brief:
          'Recover the air-freight briefcase on Beirut International Airport runway and fly or speed to Jounieh.',
      },
      beach_moto_rush: {
        title: 'Beachfront Motorcycle Rush',
        brief:
          'Tear along Ramlet al-Bayda beach promenade and the Corniche on two wheels or a fast coupe.',
      },
      prison_perimeter_break: {
        title: 'Central Prison Dossier Run',
        brief:
          'Slip into the expanded Central Prison courtyard, seize the dossier, and outrun the guard response.',
      },
      military_jet_intel: {
        title: 'Military Airbase Fighter Intel',
        brief:
          'Infiltrate the fighter jet hangars at the Military Base, grab the flight data, and escape across the causeway.',
      },
      hospital_emergency_run: {
        title: 'Beirut Hospital Emergency Dispatch',
        brief:
          'Pick up an urgent patient in Hamra and speed back to Beirut Medical Center ER bay (Repeatable).',
      },
      supermarket_supply_run: {
        title: 'Supermarket Supply Circuit',
        brief:
          'Deliver fresh stock between Hamra Hypermarket, Downtown Market, and Jounieh Supermarket.',
      },
      store_heist_escape: {
        title: 'Hamra Store Robbery & Getaway',
        brief:
          'Loot the supermarket cash register and outrun responding police cruisers to Verdun.',
      },
      courthouse_evidence_op: {
        title: 'Mountain Courthouse Evidence Op',
        brief:
          'Slip into the Mountain Courthouse hall, grab the sealed files, and deliver them to Intelligence HQ.',
      },
      mountain_villas_patrol: {
        title: 'Mountain Villas Scenic Run',
        brief:
          'Drive the connected mountain spur roads past all four hillside Lebanese villas.',
      },
      harbor_smuggler_chase: {
        title: 'Harbor Boat Intercept',
        brief:
          'Launch a speedboat from Beirut Harbor pier and intercept sea cargo off Jounieh Bay.',
      },
      bay_yacht_delivery: {
        title: 'Coastal Yacht & Ship Cruise',
        brief:
          'Sail a yacht or ship from Beirut Marina to Jounieh Pier and along Ramlet al-Bayda coast.',
      },
      fighter_jet_airstrike: {
        title: 'Fighter Jet Missile Sortie',
        brief:
          'Take off in a Fighter Jet from the Military Runway, fire missiles offshore, and land at Beirut Airport.',
      },
      sky_recon_patrol: {
        title: 'Supersonic Sky Recon Patrol',
        brief:
          'Fly a repeatable high-speed jet patrol across Corniche, Jounieh Bay, and back to Airbase.',
      },
      tank_armor_assault: {
        title: '5-Star Battle Tank Breakthrough',
        brief:
          'Drive the Heavy Tank across the causeway, smash 5-star armor units, and reach Intelligence HQ.',
      },
      intel_hq_breach: {
        title: 'Intelligence Directorate Breach',
        brief:
          'Extract the encrypted drive from Strategic Intelligence HQ and upload it at the Jounieh facility.',
      },
      intel_outpost_survival: {
        title: '60s Survival vs 5-Star Tanks',
        brief:
          'Hold out for 60 seconds around the Intelligence Facility against 5-star police and hostile tanks!',
      },
    },
    controlsList: [
      { key: 'W A S D / Arrows', action: 'Walk, Drive, Sail Boat, or Fly Heli/Jet' },
      { key: 'Space / C (or Ctrl)', action: 'Jump / Handbrake / Ascend & Descend' },
      { key: 'Shift', action: 'Sprint / Boost / Jet Afterburner' },
      { key: 'M', action: 'Open Full Beirut City Map & Pin Destination' },
      { key: 'C', action: 'Crouch (On Foot)' },
      { key: 'Right Click / V', action: 'Aim Weapon' },
      { key: 'Left Click / Ctrl / Space', action: 'Fire Weapon / Jet Missiles / Tank Cannon' },
      { key: 'R', action: 'Reload Weapon' },
      { key: '1 - 5', action: 'Switch Stored Weapon' },
      { key: 'E', action: 'Board / Exit Cars, Boats, Helis, Jets & Tanks' },
      { key: 'F', action: 'Enter Hospital, Supermarkets, Courthouse, Intel, Shops' },
      { key: 'T', action: 'Cycle Time (Sunrise / Day / Sunset / Night)' },
    ],
    webglLostMsg: 'Graphics context restored — resuming game.',
  },
};
