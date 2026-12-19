// بيانات وهمية بنفس شكل جداول قاعدة البيانات.
// كل نص بلغتين { ar, en }، والـ handler بيرجّع اللغة اللي في Accept-Language (زي ما .NET هيعمل).
// التعديلات بتتحفظ في localStorage عشان الديمو يفتكرها بعد الـ refresh.
const L = (ar: string, en: string) => ({ ar, en })
const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString()
const at = (dayOffset: number, h: number, m = 0) => { const d = new Date(); d.setDate(d.getDate() + dayOffset); d.setHours(h, m, 0, 0); return d.toISOString() }

const CHILD_NAME = L('أحمد محمد', 'Ahmed Mohamed')

function seed() {
  return {
    users: [
      { userId: 1, roleId: 1, role: 'Parent', fullName: L('سارة محمد', 'Sara Mohamed'), email: 'sara@example.com', isActive: true, createdAt: '2026-01-01' },
      { userId: 2, roleId: 2, role: 'Doctor', fullName: L('د. خالد العتيبي', 'Dr. Khaled Al-Otaibi'), email: 'dr.khaled@clinic.com', isActive: true, createdAt: '2026-01-01',
        specialty: L('طب نمو وسلوك الأطفال', 'Developmental-behavioral pediatrics'), license: 'EG-MD-48213' },
    ],
    settings: { 1: { notificationToggles: [true, true, true, true, false] }, 2: { notificationToggles: [true, true, true, true] } } as Record<number, { notificationToggles: boolean[] }>,
    child: {
      childId: 1, fullName: CHILD_NAME, dateOfBirth: '2019-05-10', gender: 'Male',
      school: L('مدرسة الرواد الابتدائية', 'Al-Rowad Primary School'), diagnosis: L('اضطراب طيف التوحد — المستوى الأول', 'Autism spectrum disorder — level 1'),
      bloodType: 'O+', weightKg: 24, heightCm: 122, zoneName: L('المدرسة', 'School'), status: L('نشِط وآمن', 'Active & safe'),
      sensitivities: [L('حساسية من الأصوات العالية', 'Sensitive to loud sounds'), L('حساسية من الفول السوداني', 'Peanut allergy'), L('يفضّل الإضاءة الهادئة', 'Prefers soft lighting')],
      sensoryProfile: L('حساسية من الأصوات العالية والإضاءة القوية', 'Sensitive to loud sounds and bright light'), foodAllergies: [L('فول سوداني', 'Peanuts')],
    },
    contacts: [
      { contactId: 1, childId: 1, contactName: L('سارة محمد', 'Sara Mohamed'), relationship: L('الأم', 'Mother'), phoneNumber: '01000001111', priorityOrder: 1 },
      { contactId: 2, childId: 1, contactName: L('محمد عبدالله', 'Mohamed Abdullah'), relationship: L('الأب', 'Father'), phoneNumber: '01000002222', priorityOrder: 2 },
      { contactId: 3, childId: 1, contactName: L('د. خالد العتيبي', 'Dr. Khaled Al-Otaibi'), relationship: L('طبيب الأطفال', 'Pediatrician'), phoneNumber: '01000003333', priorityOrder: 3 },
    ],
    activities: [
      { activityId: 1, childId: 1, title: L('فحص دوري للأسنان', 'Routine dental check'), date: at(-60, 10), status: 'Done' },
      { activityId: 2, childId: 1, title: L('تطعيم الإنفلونزا الموسمية', 'Seasonal flu vaccine'), date: at(-70, 11), status: 'Done' },
      { activityId: 3, childId: 1, title: L('جلسة تخاطب', 'Speech therapy session'), date: at(0, 17), status: 'Upcoming' },
    ],
    device: {
      deviceId: 1, childId: 1, serialNumber: 'ESP32-AC-0001', firmwareVersion: '2.4.1', batteryLevel: 82, connectivityStatus: 'Online', model: 'CareWatch v2',
      lastSyncAt: ago(2), vibrationEnabled: false, vibrationIntensity: 'Low', audioEnabled: false, audioVolume: 40, isLostMode: false,
      emergencyPhone: '0100 000 1111', emergencyDisplayText: L('أنا تايه. من فضلك كلّم ماما على الرقم ده.', "I'm lost. Please call my mom on this number."), signalStrength: 70, storageUsedPct: 34,
      features: { fallDetection: true, unusualMovement: true, gentleAlerts: true, continuousGps: true, schoolMode: false },
    },
    audio: [] as { audioId: number; title: string; fileUrl: string }[],
    alerts: [
      { alertId: 7, analysisId: 1, alertType: 'Stress', severity: 'Warning', status: 'New', createdAt: ago(4),
        title: L('توتر عالٍ — ضوضاء', 'High stress — noise'), message: L('ضوضاء 78 dB مع ارتفاع التعرق العصبي GSR. السبب المتوقع: ضوضاء عالية.', 'Noise 78 dB with elevated skin conductance (GSR). Likely cause: loud noise.') },
      { alertId: 1, zoneId: 2, alertType: 'Geofence', severity: 'Critical', status: 'New', createdAt: ago(5), latitude: 30.04, longitude: 31.21,
        title: L('خروج من المنطقة الآمنة', 'Left the safe zone'), message: L('أحمد خرج من منطقة «المدرسة» الساعة 2:30 م.', 'Ahmed left the "School" zone at 2:30 PM.') },
      { alertId: 2, alertType: 'Anomaly', severity: 'Warning', status: 'New', createdAt: ago(25),
        title: L('ارتفاع معدل ضربات القلب', 'High heart rate'), message: L('115 نبضة/د أثناء الراحة لمدة 10 دقائق.', '115 bpm at rest for 10 minutes.') },
      { alertId: 3, alertType: 'Battery', severity: 'Info', status: 'Acknowledged', createdAt: ago(60),
        title: L('بطارية الساعة منخفضة', 'Low watch battery'), message: L('البطارية 15٪، يفضّل الشحن قريبًا.', 'Battery at 15%, charge soon.') },
      { alertId: 4, alertType: 'Sos', severity: 'Critical', status: 'Acknowledged', createdAt: ago(1300),
        title: L('تم الضغط على زر الاستغاثة', 'SOS button pressed'), message: L('تم تحديث الموقع وإبلاغ جهات الطوارئ.', 'Location updated and emergency contacts notified.') },
      { alertId: 6, alertType: 'Fall', severity: 'Warning', status: 'Acknowledged', createdAt: ago(1500),
        title: L('حركة متكررة غير معتادة', 'Unusual repetitive movement'), message: L('نمط حركة متكرر لمدة 4 دقائق. قد يدل على توتر.', 'Repetitive movement pattern for 4 minutes. May indicate stress.') },
    ] as Record<string, unknown>[],
    aac: [
      ['💧', 'عايز أشرب', 'I want water', 'Needs'], ['🍎', 'جعان', 'Hungry', 'Needs'], ['🚻', 'الحمام', 'Bathroom', 'Needs'], ['🛑', 'كفاية / وقف', 'Stop', 'Answers'],
      ['🤗', 'حضن', 'Hug', 'Feelings'], ['🎧', 'دوشة', 'Too loud', 'Feelings'], ['😴', 'تعبان', 'Tired', 'Feelings'], ['🤕', 'بيوجعني', 'It hurts', 'Feelings'],
      ['🎮', 'عايز ألعب', 'I want to play', 'Activities'], ['🏠', 'عايز أروح', 'I want to go home', 'Places'], ['👍', 'أيوه', 'Yes', 'Answers'], ['👎', 'لأ', 'No', 'Answers'],
    ].map(([icon, a, e, cat], i) => ({ cardId: i + 1, childId: 1, labelArabic: L(a, e), category: cat, iconUrl: icon, showOnWatchOled: [0, 2, 3, 5].includes(i), displayOrder: [0, 2, 3, 5].indexOf(i) + 1 })),
    zones: [
      { zoneId: 1, childId: 1, createdByUserId: 1, zoneName: L('المنزل', "Home"), centerLat: 50, centerLng: 45, radiusMeters: 100, isActive: true },
      { zoneId: 2, childId: 1, createdByUserId: 1, zoneName: L('المدرسة', "School"), centerLat: 50, centerLng: 45, radiusMeters: 150, isActive: true },
      { zoneId: 3, childId: 1, createdByUserId: 1, zoneName: L('بيت الجدة', "Grandma's house"), centerLat: 30, centerLng: 60, radiusMeters: 80, isActive: false },
      { zoneId: 4, childId: 1, createdByUserId: 1, zoneName: L('النادي', "The club"), centerLat: 65, centerLng: 30, radiusMeters: 200, isActive: true },
    ],
    meds: [
      [L('فيتامين د', 'Vitamin D'), L('قرص واحد', 'One tablet'), 8, 'Taken'], [L('أوميجا 3', 'Omega 3'), L('كبسولة', 'Capsule'), 13, 'Taken'],
      [L('ميلاتونين', 'Melatonin'), L('1 مجم', '1 mg'), 20, 'Pending'], [L('شراب الحديد', 'Iron syrup'), L('5 مل', '5 ml'), 21, 'Pending'],
    ].map(([n, d, h, s], i) => ({
      medication: { medicationId: i + 1, createdByUserId: 2, childId: 1, medicationName: n, dosage: d, frequency: L('يوميًا', 'Daily'), startDate: '2026-11-01', isActive: true, reminderTimes: [`${h}:00`] },
      log: { medLogId: i + 1, medicationId: i + 1, scheduledTime: at(0, h as number, h === 20 ? 30 : 0), status: s },
    })),
    sources: [
      { sourceId: 1, title: L('دليل NICE لإدارة سلوك أطفال التوحد (CG170)', 'NICE CG170 — Autism in under 19s'), authorPublisher: 'NICE', domainCategory: 'Behavior', isVerified: true },
      { sourceId: 2, title: L('كتاب «تحليل السلوك التطبيقي ABA للأهل» — فصل 3', '"ABA for parents" — chapter 3'), authorPublisher: L('د. سلمى عادل', 'Dr. Salma Adel'), domainCategory: 'Behavior', isVerified: true },
      { sourceId: 3, title: L('كتاب «النوم عند أطفال التوحد» — فصل 2', '"Sleep in autistic children" — chapter 2'), authorPublisher: L('د. هاني رشاد', 'Dr. Hany Rashad'), domainCategory: 'Sleep', isVerified: true },
      { sourceId: 4, title: L('كتاب «التغذية والانتقائية في الأكل» — فصل 1', '"Nutrition & picky eating" — chapter 1'), authorPublisher: L('أ. نهى كمال', 'Noha Kamal'), domainCategory: 'Nutrition', isVerified: true },
      { sourceId: 5, title: L('سجل قراءات الساعة — اليوم', 'Watch readings log — today'), authorPublisher: 'AssistiveCare', domainCategory: 'General', isVerified: true },
      { sourceId: 6, title: L('AHA: معدلات النبض الطبيعية للأطفال', 'AHA: normal heart rates in children'), authorPublisher: 'AHA', domainCategory: 'Medical', isVerified: true },
      { sourceId: 7, title: L('جدول الأدوية', 'Medication schedule'), authorPublisher: 'AssistiveCare', domainCategory: 'Medical', isVerified: true },
      { sourceId: 8, title: L('AAP: Melatonin use in children with ASD', 'AAP: Melatonin use in children with ASD'), authorPublisher: 'AAP', domainCategory: 'Sleep', isVerified: true },
    ],
    chat: { 1: [], 2: [] } as Record<number, Record<string, unknown>[]>,
    library: { 1: { savedIds: [], progress: {} }, 2: { savedIds: [], progress: {} } } as Record<number, { savedIds: number[]; progress: Record<number, number> }>,
    books: [
      [L('فهم اضطراب طيف التوحد', 'Understanding autism'), L('د. منى حسين', 'Dr. Mona Hussein'), L('دليل الأهل', 'Parent guide'), 180, L('مبتدئ', 'Beginner'), '#6f8f7c', L('مدخل مبسّط للأهل: ما هو التوحد، العلامات المبكرة، وكيف تبدأ رحلة التشخيص.', 'A simple intro for parents: what autism is, early signs, and how to start the diagnosis journey.'), [L('ما هو طيف التوحد؟', 'What is the autism spectrum?'), L('العلامات المبكرة', 'Early signs'), L('خطوات التشخيص', 'Diagnosis steps'), L('بناء فريق الدعم', 'Building a support team')]],
      [L('التكامل الحسي في الحياة اليومية', 'Sensory integration in daily life'), L('أ. ريم السيد', 'Reem El-Sayed'), L('التكامل الحسي', 'Sensory'), 140, L('متوسط', 'Intermediate'), '#8a7a5c', L('كيف تقرأ إشارات الحمل الحسي الزائد، وتصمم بيئة منزلية هادئة.', 'How to read signs of sensory overload and design a calm home.'), [L('الحواس السبع', 'The seven senses'), L('الحمل الحسي الزائد', 'Sensory overload'), L('ركن الهدوء', 'The calm corner'), L('الأنشطة الحسية', 'Sensory activities')]],
      [L('التواصل البصري بالصور (PECS)', 'Picture communication (PECS)'), L('د. أحمد فؤاد', 'Dr. Ahmed Fouad'), L('التواصل', 'Communication'), 120, L('مبتدئ', 'Beginner'), '#5c7a8a', L('دليل عملي لاستخدام بطاقات الصور لتعليم الطفل طلب احتياجاته.', 'A practical guide to using picture cards so the child can ask for needs.'), [L('مراحل PECS', 'PECS phases'), L('صنع البطاقات', 'Making cards'), L('التدريب اليومي', 'Daily practice'), L('قياس التقدم', 'Measuring progress')]],
      [L('تحليل السلوك التطبيقي ABA للأهل', 'ABA for parents'), L('د. سلمى عادل', 'Dr. Salma Adel'), L('تعديل السلوك', 'Behavior'), 220, L('متقدم', 'Advanced'), '#7c6f8f', L('مبادئ ABA بلغة بسيطة: التعزيز، تحليل المهام، والتعامل مع نوبات الغضب.', 'ABA principles in plain words: reinforcement, task analysis and handling meltdowns.'), [L('مبادئ التعزيز', 'Reinforcement'), L('تحليل المهام', 'Task analysis'), L('إدارة نوبات الغضب', 'Managing meltdowns'), L('التعميم', 'Generalization')]],
      [L('النوم عند أطفال التوحد', 'Sleep in autistic children'), L('د. هاني رشاد', 'Dr. Hany Rashad'), L('الصحة', 'Health'), 96, L('مبتدئ', 'Beginner'), '#4f6b78', L('روتين نوم ثابت، الميلاتونين، وتهيئة غرفة النوم.', 'A steady sleep routine, melatonin, and preparing the bedroom.'), [L('لماذا يصعب النوم؟', 'Why is sleep hard?'), L('روتين المساء', 'Evening routine'), L('البيئة المناسبة', 'The right environment'), L('متى نستشير الطبيب', 'When to see a doctor')]],
      [L('التغذية والانتقائية في الأكل', 'Nutrition & picky eating'), L('أ. نهى كمال', 'Noha Kamal'), L('الصحة', 'Health'), 110, L('متوسط', 'Intermediate'), '#8f6f5c', L('التعامل مع رفض الأطعمة وتوسيع قائمة الطعام خطوة بخطوة.', 'Handling food refusal and widening the menu step by step.'), [L('أسباب الانتقائية', 'Causes of picky eating'), L('سلّم الأطعمة', 'The food ladder'), L('الوجبة الهادئة', 'The calm meal'), L('مكملات غذائية', 'Supplements')]],
      [L('الدمج المدرسي', 'School inclusion'), L('د. ياسر نبيل', 'Dr. Yasser Nabil'), L('التعليم', 'Education'), 160, L('متوسط', 'Intermediate'), '#5c8a7a', L('كيف تتعاون مع المدرسة، والخطة التعليمية الفردية IEP.', 'Working with the school, and the individual education plan (IEP).'), [L('حقوق الطفل', "The child's rights"), L('خطة IEP', 'The IEP'), L('دور مُعلم الظل', 'The shadow teacher'), L('التواصل مع المدرسة', 'Talking to the school')]],
      [L('المهارات الاجتماعية باللعب', 'Social skills through play'), L('أ. دينا مراد', 'Dina Mourad'), L('التواصل', 'Communication'), 130, L('مبتدئ', 'Beginner'), '#7a8a5c', L('ألعاب منزلية تبني التواصل والتناوب والمشاركة.', 'Home games that build communication, turn-taking and sharing.'), [L('اللعب الموازي', 'Parallel play'), L('ألعاب التناوب', 'Turn-taking games'), L('القصص الاجتماعية', 'Social stories'), L('اللعب الجماعي', 'Group play')]],
      [L('رعاية الأهل لأنفسهم', 'Parents caring for themselves'), L('د. منى حسين', 'Dr. Mona Hussein'), L('دليل الأهل', 'Parent guide'), 88, L('مبتدئ', 'Beginner'), '#8a5c6f', L('الضغط النفسي على مقدّمي الرعاية، ومصادر الدعم.', 'Caregiver stress, and where to find support.'), [L('الإرهاق الأبوي', 'Parental burnout'), L('طلب المساعدة', 'Asking for help'), L('مجموعات الدعم', 'Support groups'), L('وقت لنفسك', 'Time for yourself')]],
    ].map(([title, author, category, pages, level, color, summary, chapters], i) => ({ materialId: i + 1, contentType: 'Book', title, author, category, pages, level, color, summary, chapters })),
    reports: [] as Record<string, unknown>[],
    // ===== الطبيب =====
    patients: [
      [1, L('أحمد محمد', 'Ahmed Mohamed'), 7, 'Male', L('ASD مستوى 1', 'ASD level 1'), L('سارة محمد', 'Sara Mohamed'), 78, 'Medium', L('خروج من منطقة آمنة + نبض مرتفع', 'Left safe zone + high HR'), at(3, 10)],
      [2, L('ليلى حسن', 'Laila Hassan'), 5, 'Female', L('ASD مستوى 2', 'ASD level 2'), L('منى علي', 'Mona Ali'), 92, 'High', L('3 نوبات حركة متكررة اليوم', '3 repetitive-movement episodes today'), at(0, 16)],
      [3, L('يوسف إبراهيم', 'Youssef Ibrahim'), 9, 'Male', L('ASD + ADHD', 'ASD + ADHD'), L('إبراهيم كمال', 'Ibrahim Kamal'), 84, 'Medium', L('اضطراب نوم 4 ليالٍ', 'Disturbed sleep 4 nights'), at(5, 11)],
      [4, L('مريم خالد', 'Mariam Khaled'), 6, 'Female', L('ASD مستوى 1', 'ASD level 1'), L('خالد سمير', 'Khaled Samir'), 76, 'Low', L('—', '—'), at(10, 9)],
      [5, L('عمر طارق', 'Omar Tarek'), 8, 'Male', L('ASD مستوى 2', 'ASD level 2'), L('طارق فهمي', 'Tarek Fahmy'), 81, 'Low', L('—', '—'), at(12, 12)],
      [6, L('جنى أشرف', 'Jana Ashraf'), 4, 'Female', L('تحت التقييم', 'Under assessment'), L('أشرف نادر', 'Ashraf Nader'), 98, 'High', L('حرارة 38.2° + بطء استجابة', 'Temp 38.2° + slow response'), at(1, 10)],
    ].map(([childId, fullName, age, gender, diagnosis, parentName, heartRateBpm, risk, flag, nextVisitAt]) => ({
      childId, fullName, age, gender, diagnosis, parentName, heartRateBpm, risk, flag, nextVisitAt, fileNo: `#AC-${1000 + (childId as number)}`,
      bloodType: 'O+', weightKg: 24, heightCm: 122, allergy: L('فول سوداني', 'Peanuts'), sensory: L('أصوات عالية، إضاءة قوية', 'Loud sounds, bright light'), spo2: 98, skinTemp: 36.8, sleepHours: 8.2,
    })),
    appointments: [
      [4, L('مريم خالد', 'Mariam Khaled'), 10, 0, L('متابعة دورية', 'Routine follow-up'), 'Clinic'],
      [5, L('عمر طارق', 'Omar Tarek'), 12, 30, L('مراجعة خطة سلوكية', 'Behavior plan review'), 'Online'],
      [2, L('ليلى حسن', 'Laila Hassan'), 16, 0, L('تقييم عاجل للنوبات', 'Urgent episode assessment'), 'Clinic'],
      [3, L('يوسف إبراهيم', 'Youssef Ibrahim'), 18, 0, L('مراجعة النوم', 'Sleep review'), 'Online'],
    ].map(([childId, patientName, h, m, kind, mode], i) => ({ appointmentId: i + 1, childId, patientName, startsAt: at(0, h as number, m as number), kind, mode, checkedIn: false })),
    medAlerts: [
      [6, L('جنى أشرف', 'Jana Ashraf'), 'Critical', L('حرارة 38.2° مع انخفاض النشاط', 'Temp 38.2° with low activity'), 12],
      [2, L('ليلى حسن', 'Laila Hassan'), 'Critical', L('3 نوبات حركة متكررة خلال 4 ساعات', '3 repetitive-movement episodes in 4 hours'), 40],
      [1, L('أحمد محمد', 'Ahmed Mohamed'), 'Warning', L('نبض 115 أثناء الراحة لمدة 10 دقائق', 'HR 115 at rest for 10 minutes'), 60],
      [3, L('يوسف إبراهيم', 'Youssef Ibrahim'), 'Warning', L('نوم أقل من 6 ساعات لـ 4 ليالٍ', 'Under 6 hours of sleep for 4 nights'), 300],
      [5, L('عمر طارق', 'Omar Tarek'), 'Info', L('التزام دوائي 100٪ هذا الأسبوع', '100% medication adherence this week'), 1440],
    ].map(([childId, patientName, severity, message, min], i) => ({ alertId: 100 + i, childId, patientName, severity, message, createdAt: ago(min as number), reviewed: false })),
    rx: [
      [1, L('أحمد محمد', 'Ahmed Mohamed'), L('ميلاتونين', 'Melatonin'), L('1 مجم قبل النوم', '1 mg at bedtime'), '2026-11-01', true, 92],
      [3, L('يوسف إبراهيم', 'Youssef Ibrahim'), L('ميثيلفينيدات', 'Methylphenidate'), L('10 مجم صباحًا', '10 mg in the morning'), '2026-10-15', true, 78],
      [2, L('ليلى حسن', 'Laila Hassan'), L('أوميجا 3', 'Omega 3'), L('كبسولة يوميًا', 'One capsule daily'), '2026-09-20', true, 85],
      [1, L('أحمد محمد', 'Ahmed Mohamed'), L('فيتامين د', 'Vitamin D'), L('1000 وحدة', '1000 IU'), '2026-09-01', true, 100],
      [5, L('عمر طارق', 'Omar Tarek'), L('ريسبيريدون', 'Risperidone'), L('0.25 مجم', '0.25 mg'), '2026-08-01', false, 0],
    ].map(([childId, patientName, medicationName, dosage, startDate, isActive, adherencePct], i) => ({ medicationId: 200 + i, childId, patientName, medicationName, dosage, startDate, isActive, adherencePct })),
    labs: [
      [1, L('أحمد محمد', 'Ahmed Mohamed'), L('صورة دم كاملة CBC', 'Complete blood count (CBC)'), '2026-11-20', L('طبيعي', 'Normal'), 'Normal'],
      [1, L('أحمد محمد', 'Ahmed Mohamed'), L('فيتامين د', 'Vitamin D'), '2026-11-20', L('منخفض قليلًا (24)', 'Slightly low (24)'), 'Abnormal'],
      [2, L('ليلى حسن', 'Laila Hassan'), L('تخطيط دماغ EEG', 'EEG'), '2026-11-10', L('بانتظار التقرير', 'Awaiting report'), 'Pending'],
      [3, L('يوسف إبراهيم', 'Youssef Ibrahim'), L('تقييم ADOS-2', 'ADOS-2 assessment'), '2026-11-01', L('مكتمل', 'Completed'), 'Normal'],
    ].map(([childId, patientName, testName, takenAt, result, status], i) => ({ labId: 300 + i, childId, patientName, testName, takenAt, result, status })),
    notes: [
      [1, '2026-11-20', L('استجابة جيدة للميلاتونين. تحسّن النوم 40 دقيقة في المتوسط. الاستمرار بنفس الجرعة.', 'Good response to melatonin. Sleep improved by 40 minutes on average. Continue the same dose.')],
      [1, '2026-11-01', L('حساسية سمعية واضحة في الفصل. أوصيت بسماعات عزل للضوضاء وركن هادئ.', 'Clear auditory sensitivity in class. Recommended noise-cancelling headphones and a quiet corner.')],
      [1, '2026-10-15', L('تقييم تخاطب: 3–4 كلمات في الجملة. إحالة لجلسات تخاطب مرتين أسبوعيًا.', 'Speech assessment: 3–4 words per sentence. Referred to speech therapy twice a week.')],
    ].map(([childId, createdAt, content], i) => ({ noteId: 400 + i, childId, authorUserId: 2, createdAt, content })) as Record<string, unknown>[],
  }
}

export type Db = ReturnType<typeof seed>
const KEY = 'ac-mock-db-v1'
function load(): Db { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s) } catch { /* بيانات بايظة: نبدأ من جديد */ } return seed() }
export const db: Db = load()
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* المساحة مليانة */ } }
export const resetDb = () => { localStorage.removeItem(KEY); location.reload() }

// نوبات التوتر: مولّدة بالنسبة لتاريخ النهارده عشان فلتر التقارير يلاقي بيانات
export const stressEvents = () => [
  [-6, 10, 40, 'High', 'Noise', 112, 81], [-5, 11, 15, 'Elevated', 'Movement', 104, 58], [-4, 15, 5, 'High', 'Noise', 118, 84],
  [-3, 12, 20, 'Elevated', 'SilentStress', 101, 49], [-2, 11, 50, 'High', 'Noise', 115, 79], [-1, 9, 30, 'Elevated', 'RoutineChange', 99, 55],
  [0, 11, 5, 'High', 'Noise', 116, 82], [0, 15, 10, 'Elevated', 'Movement', 103, 60],
].map(([d, h, m, stressState, trigger, heartRateBpm, noiseLevelDb], i) => ({ eventId: i + 1, childId: 1, occurredAt: at(d as number, h as number, m as number), stressState, trigger, heartRateBpm, noiseLevelDb }))
