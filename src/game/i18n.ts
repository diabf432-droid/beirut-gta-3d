import {
  DistrictId,
  GangId,
  Language,
  MissionCategory,
  MissionId,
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
  missionPrompt: string;
  missionsTitle: string;
  garageTitle: string;
  weaponShopTitle: string;
  controlsTitle: string;
  startMission: string;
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
    wantedLabel: 'مطلوب',
    evadingLabel: 'جارٍ الهروب',
    speedUnit: 'كم/س',
    onFoot: 'سيراً',
    crouching: 'منحنٍ',
    reloading: 'تلقيم...',
    enterCarPrompt: 'اضغط E لركوب السيارة',
    exitCarPrompt: 'اضغط E للنزول من السيارة',
    cafePrompt: 'اضغط F: قهوة ومنقوشة ($15)',
    garagePrompt: 'اضغط F: فتح معرض السيارات',
    weaponShopPrompt: 'اضغط F: شراء الأسلحة والذخيرة',
    gasPrompt: 'اضغط F: صيانة وتعبئة وقود ($25)',
    policeStationPrompt: 'اضغط F: مكتب الاستقبال - مركز شرطة بيروت',
    missionPrompt: 'اضغط F: بدء المهمة',
    missionsTitle: 'المهام والسرقات',
    garageTitle: 'معرض السيارات',
    weaponShopTitle: 'متجر الأسلحة',
    controlsTitle: 'التحكم والإعدادات',
    startMission: 'بدء المهمة',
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
    bustedTitle: 'تم إيقافك في بيروت',
    bustedDesc:
      'تمت معالجتك في المستشفى ودفع رسوم الطوارئ (-$75). كافة أسلحتك وسياراتك محفوظة.',
    respawnBtn: 'العودة إلى الحمرا',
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
      police_cruiser: {
        name: 'دورية قوى الأمن',
        desc: 'سيارة مطاردة سريعة مجهزة بصفارات الإنذار.',
      },
      tactical_swat: {
        name: 'مدرعة التدخل السريع',
        desc: 'مركبة تكتيكية ثقيلة لمستوى الخطر الخامس.',
      },
      helicopter: {
        name: 'هليكوبتر الأرز الجوية',
        desc: 'مروحية سريعة للإقلاع العمودي والتحليق فوق سماء بيروت والجبل.',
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
    missionCategories: {
      story: 'قصة',
      delivery: 'توصيل',
      race: 'سباق',
      driving: 'قيادة',
      robbery: 'سرقة',
      chase: 'مطاردة',
      collect: 'تجميع',
      gang: 'عصابات',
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
    },
    controlsList: [
      { key: 'W A S D / الأسهم', action: 'المشي أو القيادة أو توجيه الهليكوبتر' },
      { key: 'Space / C (أو Ctrl)', action: 'القفز / فرامل اليد / صعود وهبوط الهليكوبتر' },
      { key: 'Shift', action: 'الركض السريع / التربو بالسيارة والهليكوبتر' },
      { key: 'M', action: 'فتح خريطة بيروت الكاملة وتحديد الوجهة' },
      { key: 'C', action: 'الانحناء والتخفي (على الأقدام)' },
      { key: 'كليك يمين / V', action: 'تصويب السلاح' },
      { key: 'كليك يسار / Ctrl', action: 'إطلاق النار' },
      { key: 'R', action: 'تلقيم الذخيرة' },
      { key: '1 - 5', action: 'تبديل الأسلحة المخزنة' },
      { key: 'E', action: 'ركوب / نزول السيارة والهليكوبتر' },
      { key: 'F', action: 'دخول متجر الأسلحة، مركز الشرطة، المعرض، الوقود' },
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
    wantedLabel: 'Wanted',
    evadingLabel: 'Evading',
    speedUnit: 'km/h',
    onFoot: 'On Foot',
    crouching: 'Crouching',
    reloading: 'Reloading...',
    enterCarPrompt: 'Press E to Enter Car',
    exitCarPrompt: 'Press E to Exit Car',
    cafePrompt: 'Press F: Coffee & Manoushe ($15)',
    garagePrompt: 'Press F: Open Beirut Garage',
    weaponShopPrompt: 'Press F: Buy Weapons & Ammo',
    gasPrompt: 'Press F: Repair & Refuel Vehicle ($25)',
    policeStationPrompt: 'Press F: Beirut Police HQ Reception',
    missionPrompt: 'Press F: Start Mission',
    missionsTitle: 'Missions & Collectibles',
    garageTitle: 'Beirut Garage',
    weaponShopTitle: 'Beirut Armory',
    controlsTitle: 'Controls & Save',
    startMission: 'Start Mission',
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
    bustedTitle: 'Busted & Hospitalized',
    bustedDesc:
      'Patched up at Beirut Clinic (-$75 fee). Your weapons, ammo, vehicles, and mission progress are saved.',
    respawnBtn: 'Respawn in Hamra',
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
      police_cruiser: {
        name: 'Police Interceptor',
        desc: 'Fast patrol unit equipped with dual emergency sirens.',
      },
      tactical_swat: {
        name: 'Tactical Response SUV',
        desc: 'Armored 5-star special response unit built for heavy pursuit.',
      },
      helicopter: {
        name: 'Cedar Sky Helicopter',
        desc: 'Agile rotorcraft for vertical takeoff and aerial Beirut traversal.',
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
    missionCategories: {
      story: 'Story',
      delivery: 'Delivery',
      race: 'Race',
      driving: 'Driving',
      robbery: 'Robbery',
      chase: 'Chase',
      collect: 'Collect',
      gang: 'Gangs',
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
    },
    controlsList: [
      { key: 'W A S D / Arrows', action: 'Walk, Drive, or Steer Helicopter' },
      { key: 'Space / C (or Ctrl)', action: 'Jump / Handbrake / Helicopter Ascend & Descend' },
      { key: 'Shift', action: 'Sprint / Vehicle & Helicopter Boost' },
      { key: 'M', action: 'Open Full Beirut City Map & Pin Destination' },
      { key: 'C', action: 'Crouch (On Foot)' },
      { key: 'Right Click / V', action: 'Aim Weapon' },
      { key: 'Left Click / Ctrl', action: 'Fire Weapon' },
      { key: 'R', action: 'Reload Weapon' },
      { key: '1 - 5', action: 'Switch Stored Weapon' },
      { key: 'E', action: 'Enter or Exit Vehicle / Helicopter' },
      { key: 'F', action: 'Enter Armory, Police HQ, Garage, Fuel' },
      { key: 'T', action: 'Cycle Time (Sunrise / Day / Sunset / Night)' },
    ],
    webglLostMsg: 'Graphics context restored — resuming game.',
  },
};
