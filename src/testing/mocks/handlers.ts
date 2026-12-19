// سيرفر وهمي (MSW) بيرد بنفس شكل الـ API المتفق عليه مع .NET.
// لما الـ API الحقيقي يجهز: VITE_USE_MOCKS=false، ومن غير أي تغيير في باقي الكود.
import { http, HttpResponse, delay } from 'msw'
import { db, persist, stressEvents } from './db'
import type { StressState, Trigger } from '@/types/api'

const A = (p: string) => `*/api${p}`
const now = () => new Date().toISOString()
const jitter = (v: number, d: number, dp = 0) => +(v + (Math.random() - 0.5) * 2 * d).toFixed(dp)
const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString()

// ===== مساعدات =====
type Lang = 'ar' | 'en'
const langOf = (r: Request): Lang => (r.headers.get('Accept-Language')?.startsWith('en') ? 'en' : 'ar')
// أي object شكله { ar, en } بيتحول للنص باللغة المطلوبة
function loc<T>(v: T, lang: Lang): T {
  if (Array.isArray(v)) return v.map((x) => loc(x, lang)) as T
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    const k = Object.keys(o)
    if (k.length === 2 && 'ar' in o && 'en' in o) return o[lang] as T
    return Object.fromEntries(k.map((key) => [key, loc(o[key], lang)])) as T
  }
  return v
}
const json = (r: Request, data: unknown, status = 200) => HttpResponse.json(loc(data, langOf(r)) as never, { status })
const noContent = () => { persist(); return new HttpResponse(null, { status: 204 }) }
// التوكن الوهمي = mock-jwt-{userId}
const userIdOf = (r: Request) => Number(r.headers.get('Authorization')?.split('-').pop()) || 1
const bad = (title: string, status = 400, errors?: Record<string, string[]>) => HttpResponse.json({ title, status, errors }, { status })

// ===== محاكاة قراءات الساعة =====
const PROFILES: Record<StressState, { hr: number; hrv: number; gsr: number; temp: number; noise: number; trig: Trigger }> = {
  Calm: { hr: 82, hrv: 62, gsr: 2.4, temp: 33.4, noise: 48, trig: 'Unknown' },
  Elevated: { hr: 104, hrv: 44, gsr: 5.6, temp: 34.6, noise: 52, trig: 'SilentStress' },
  High: { hr: 96, hrv: 38, gsr: 6.8, temp: 34.1, noise: 78, trig: 'Noise' },
}
let sim: StressState = 'High'
let simSince = Date.now() - 4 * 60_000
let readingId = 1000
function liveReading() {
  const p = PROFILES[sim]
  const reading = { readingId: ++readingId, deviceId: 1, heartRateBpm: jitter(p.hr, 2), hrvRmssd: jitter(p.hrv, 2), gsrEdaValue: jitter(p.gsr, 0.2, 1), skinTemp: jitter(p.temp, 0.1, 1), noiseLevelDb: jitter(p.noise, 2), recordedAt: now() }
  const analysis = { analysisId: readingId, modelId: 1, readingId, stressState: sim, predictedTrigger: p.trig, confidenceScore: sim === 'Calm' ? 0.93 : 0.87, isAnomaly: sim === 'High', anomalyScore: sim === 'High' ? 0.72 : 0.2, analyzedAt: new Date(simSince).toISOString() }
  return { reading, analysis }
}

// ===== ردود الشات (بدل نموذج RAG لحد ما فريق الـ AI يخلص) =====
type Rule = [RegExp, { ar: string; en: string }, number[]]
const PARENT_BOT: Rule[] = [
  [/غضب|نوب|اهدي|أهدي|هدي|هدّ|عصبي|calm|meltdown|tantrum/i, { ar: 'وقت النوبة:\n1. قلّل الأصوات والإضاءة حوالين أحمد.\n2. اتكلم بجمل قصيرة وصوت هادي.\n3. اديله مساحة آمنة أو «ركن الهدوء».\n4. استخدم الأداة الحسية المفضلة (ضغط عميق، بطانية ثقيلة).\nبعد ما يهدى، سجّل اللي حصل قبل النوبة عشان نعرف المحفّز.', en: 'During a meltdown:\n1. Lower the noise and lights around Ahmed.\n2. Use short sentences and a calm voice.\n3. Give him a safe space or a "calm corner".\n4. Use his favorite sensory tool (deep pressure, weighted blanket).\nOnce he calms down, note what happened before so we can find the trigger.' }, [1, 2]],
  [/نبض|قلب|ضربات|heart|pulse/i, { ar: 'آخر قراءة للنبض حوالي 96 ن/د. من 25 دقيقة كان فيه ارتفاع لـ 115 وقت الراحة.\nلو الارتفاع رجع:\n• اتأكد إن الساعة لابسة كويس.\n• شوف هل فيه توتر أو مجهود.\n• لو استمر فوق 120 أكتر من 15 دقيقة كلّم د. خالد.', en: 'The latest heart rate is about 96 bpm. 25 minutes ago it rose to 115 at rest.\nIf it rises again:\n• Make sure the watch is worn properly.\n• Check for stress or physical effort.\n• If it stays above 120 for more than 15 minutes, call Dr. Khaled.' }, [5, 6]],
  [/نوم|ينام|سهر|sleep|bed/i, { ar: 'روتين نوم مقترح:\n7:30 م عشاء خفيف\n8:00 م حمّام دافي\n8:15 م ميلاتونين (حسب وصفة الطبيب)\n8:30 م قصة بصوت هادي + إضاءة خافتة\n9:00 م نوم\nثبّت نفس الترتيب كل يوم.', en: 'Suggested sleep routine:\n7:30 PM light dinner\n8:00 PM warm bath\n8:15 PM melatonin (as prescribed)\n8:30 PM a calm story + dim lights\n9:00 PM sleep\nKeep the same order every day.' }, [3, 8]],
  [/ملخص|يوم|النهارده|summary|today/i, { ar: 'ملخص يوم أحمد:\n• الخطوات: 5,420\n• متوسط النبض: 78\n• نوبتين توتر بسبب الضوضاء\n• الأدوية: 2 من 4 اتاخدت\n• تنبيه مهم: خروج من منطقة المدرسة 2:30 م', en: "Ahmed's day:\n• Steps: 5,420\n• Average HR: 78\n• Two stress episodes caused by noise\n• Meds: 2 of 4 taken\n• Important alert: left the school zone at 2:30 PM" }, [5, 7]],
  [/دوا|دواء|أدوية|ادوية|علاج|فيتامين|med|pill/i, { ar: 'أدوية النهارده:\n✅ فيتامين د 8:00 ص\n✅ أوميجا 3 1:00 م\n⏳ ميلاتونين 8:30 م\n⏳ شراب الحديد 9:00 م\nهفكّرك قبل كل ميعاد بـ 10 دقايق.', en: "Today's meds:\n✅ Vitamin D 8:00 AM\n✅ Omega 3 1:00 PM\n⏳ Melatonin 8:30 PM\n⏳ Iron syrup 9:00 PM\nI'll remind you 10 minutes before each one." }, [7]],
  [/أكل|اكل|طعام|يرفض|تغذي|food|eat/i, { ar: 'للانتقائية في الأكل: قدّم الأكل الجديد جنب أكلة بيحبها، بكميات صغيرة جدًا، من غير ضغط. كرر 10–15 مرة. وخد بالك من حساسية الفول السوداني.', en: 'For picky eating: offer the new food next to a favorite one, in very small amounts, with no pressure. Repeat 10–15 times. Mind the peanut allergy.' }, [4]],
]
const DOCTOR_BOT: Rule[] = [
  [/خطر|أولوية|اولوية|مين|priority|risk/i, { ar: 'أولوية المتابعة اليوم:\n1. جنى أشرف — حرارة 38.2° وبطء استجابة (عالي)\n2. ليلى حسن — 3 نوبات حركة متكررة (عالي)\n3. أحمد محمد — نبض راحة مرتفع + خروج من منطقة آمنة (متوسط)\nاقتراح: تواصل مع ولي أمر جنى أولًا.', en: "Today's priorities:\n1. Jana Ashraf — temp 38.2° and slow response (high)\n2. Laila Hassan — 3 repetitive-movement episodes (high)\n3. Ahmed Mohamed — high resting HR + left a safe zone (medium)\nSuggestion: contact Jana's parent first." }, [5]],
  [/أحمد|احمد|ملخص|ahmed|summary/i, { ar: 'ملخص أحمد محمد (7 سنوات، ASD م1):\n• نبض متوسط 78، ارتفاع لحظي 115 اليوم\n• نوم متحسّن بعد الميلاتونين (+40 د)\n• فيتامين د منخفض قليلًا (24)\n• التزام دوائي 92٪\nمقترح: إعادة فيتامين د بعد 8 أسابيع ومراجعة المحفّزات الحسية وقت الفسحة.', en: 'Ahmed Mohamed (7 y, ASD L1):\n• Average HR 78, spike to 115 today\n• Sleep improved after melatonin (+40 min)\n• Vitamin D slightly low (24)\n• Medication adherence 92%\nSuggestion: repeat vitamin D in 8 weeks and review sensory triggers at recess.' }, [5, 7]],
  [/نوم|ميلاتونين|melatonin|sleep/i, { ar: 'الميلاتونين 1–3 مجم قبل النوم بـ 30–60 دقيقة شائع في أطفال ASD مع روتين سلوكي ثابت. راجع بيانات النوم من الساعة لمدة أسبوعين قبل تعديل الجرعة.', en: 'Melatonin 1–3 mg 30–60 minutes before bed is common in children with ASD, with a steady behavioral routine. Review two weeks of watch sleep data before changing the dose.' }, [8, 3]],
  [/نوب|حركة|تكرار|ليلى|laila|episode|movement/i, { ar: 'نمط ليلى: الحركة المتكررة بتحصل بين 11 ص و1 م، ومرتبطة بارتفاع النبض بنسبة 18٪. ده متوافق مع حمل حسي زائد وقت الأنشطة الجماعية. مقترح: مراجعة الجدول المدرسي وتقييم وظيفي للسلوك FBA.', en: "Laila's pattern: repetitive movement happens between 11 AM and 1 PM, linked to an 18% HR rise. This fits sensory overload during group activities. Suggestion: review the school schedule and do a functional behavior assessment (FBA)." }, [1, 5]],
  [/تقرير|اكتب|report|write/i, { ar: 'مسودة تقرير:\nالمريض: أحمد محمد — 7 سنوات\nالتشخيص: اضطراب طيف التوحد، المستوى الأول\nالملاحظات: تحسّن النوم، حساسية سمعية، نبض راحة مرتفع لحظيًا.\nالخطة: استمرار الميلاتونين 1 مجم، مكمل فيتامين د، متابعة بعد 4 أسابيع.', en: 'Report draft:\nPatient: Ahmed Mohamed — 7 years\nDiagnosis: autism spectrum disorder, level 1\nNotes: better sleep, auditory sensitivity, transient high resting HR.\nPlan: continue melatonin 1 mg, vitamin D supplement, follow up in 4 weeks.' }, [1]],
]
const FALLBACK = {
  1: { ar: 'أقدر أساعدك في: النوبات والتهدئة، النبض والمؤشرات، النوم، الأدوية، الأكل والتغذية. جرّب تسألني عن واحدة منهم.', en: 'I can help with: meltdowns and calming, heart rate and readings, sleep, medications, food and nutrition. Try asking about one of them.' },
  2: { ar: 'جرّب: «مين أولوية اليوم؟»، «ملخص أحمد»، «نوبات ليلى»، «جرعة الميلاتونين»، «اكتب تقرير».', en: 'Try: "Who\'s the priority today?", "Ahmed\'s summary", "Laila\'s episodes", "Melatonin dose", "Write a report".' },
}

const hrSeries = (base: number) => [72, 75, 80, 92, 88, 79, 76, 84, 95, 81, 77, 74].map((v, i) => ({ at: ago((11 - i) * 60), bpm: v + base - 78 }))

export const handlers = [
  // ===== Auth =====
  http.post(A('/auth/login'), async ({ request }) => {
    const { email } = (await request.json()) as { email: string }
    await delay(400)
    const user = db.users.find((u) => u.email === email.trim().toLowerCase())
    if (!user) return bad(langOf(request) === 'en' ? 'Wrong email or password' : 'بيانات الدخول غلط', 401)
    return json(request, { accessToken: `mock-jwt-${user.userId}`, refreshToken: `mock-refresh-${user.userId}`, expiresAt: ago(-60), user })
  }),
  http.post(A('/auth/refresh'), async ({ request }) => {
    const { refreshToken } = (await request.json()) as { refreshToken: string }
    const user = db.users.find((u) => u.userId === Number(refreshToken.split('-').pop()))
    return user ? json(request, { accessToken: `mock-jwt-${user.userId}`, refreshToken, expiresAt: ago(-60), user }) : bad('Invalid refresh token', 401)
  }),
  http.get(A('/users/me'), ({ request }) => json(request, db.users.find((u) => u.userId === userIdOf(request)))),
  http.patch(A('/users/me'), async ({ request }) => {
    const u = db.users.find((x) => x.userId === userIdOf(request))!
    Object.assign(u, await request.json()); persist(); return json(request, u)
  }),
  http.get(A('/users/me/settings'), ({ request }) => json(request, db.settings[userIdOf(request)])),
  http.put(A('/users/me/settings'), async ({ request }) => { db.settings[userIdOf(request)] = (await request.json()) as never; return noContent() }),

  // ===== الطفل =====
  http.get(A('/children'), ({ request }) => json(request, [db.child])),
  http.get(A('/children/:id'), ({ request }) => json(request, db.child)),
  http.get(A('/children/:id/emergency-contacts'), ({ request }) => json(request, db.contacts)),
  http.get(A('/children/:id/health-activities'), ({ request }) => json(request, db.activities)),
  http.get(A('/children/:id/dashboard'), ({ request }) => json(request, {
    steps: 5420, stepsDeltaPct: 12, hrSeries: hrSeries(78),
    insights: [
      { title: { ar: 'الضوضاء أهم محفز', en: 'Noise is the top trigger' }, text: { ar: 'سبقت 62٪ من نوبات التوتر هذا الأسبوع، خصوصًا وقت الفسحة.', en: 'It preceded 62% of stress episodes this week, mostly at recess.' } },
      { title: { ar: 'نشاط صباحي منتظم', en: 'Regular morning activity' }, text: { ar: 'أعلى حركة بين 8 و10 صباحًا يوميًا هذا الأسبوع.', en: 'Highest movement between 8 and 10 AM every day this week.' } },
      { title: { ar: 'نوم أفضل', en: 'Better sleep' }, text: { ar: 'النوم تحسن 40 دقيقة في المتوسط بعد روتين المساء.', en: 'Sleep improved by 40 minutes on average after the evening routine.' } },
    ],
  })),

  // ===== القراءات اللحظية =====
  http.get(A('/children/:id/readings/latest'), () => HttpResponse.json(liveReading())),
  // خاص بالديمو فقط: يغيّر حالة المحاكاة (مش جزء من API الـ .NET)
  http.post(A('/children/:id/simulate-stress'), async ({ request }) => {
    sim = ((await request.json()) as { state: StressState }).state; simSince = Date.now()
    return HttpResponse.json(liveReading())
  }),

  // ===== التحليلات والتقارير =====
  http.get(A('/children/:id/analytics/correlation'), () => {
    const noise = [45, 52, 61, 82, 79, 55, 48, 74, 58, 50, 47, 44], imu = [20, 35, 40, 85, 70, 30, 25, 65, 30, 28, 22, 15], ep = [0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0]
    return HttpResponse.json(noise.map((n, i) => ({ hour: String(((i + 7) % 12) + 1), noiseDb: n, movement: imu[i], episode: !!ep[i] })))
  }),
  http.get(A('/children/:id/analytics/triggers'), () => HttpResponse.json([
    { trigger: 'Noise', percent: 62 }, { trigger: 'SilentStress', percent: 18 }, { trigger: 'Movement', percent: 12 }, { trigger: 'RoutineChange', percent: 8 },
  ])),
  http.get(A('/children/:id/stress-events'), ({ request }) => {
    const u = new URL(request.url), from = u.searchParams.get('from') ?? '', to = u.searchParams.get('to') ?? '9999'
    return HttpResponse.json(stressEvents().filter((e) => e.occurredAt.slice(0, 10) >= from && e.occurredAt.slice(0, 10) <= to))
  }),
  http.get(A('/children/:id/reports'), ({ request }) => json(request, db.reports)),
  http.post(A('/children/:id/reports'), async ({ request }) => {
    const r = { reportId: Date.now(), generatedByUserId: userIdOf(request), childId: 1, fileUrl: '#', generatedAt: now(), ...((await request.json()) as object) }
    db.reports.unshift(r); persist(); return json(request, r, 201)
  }),

  // ===== التنبيهات =====
  http.get(A('/children/:id/alerts'), ({ request }) => json(request, db.alerts)),
  http.patch(A('/alerts/:id/acknowledge'), ({ params }) => {
    const a = db.alerts.find((x) => x.alertId === +params.id!); if (a) a.status = 'Acknowledged'
    return noContent()
  }),
  http.post(A('/alerts/:id/feedback'), async ({ params, request }) => {
    const b = (await request.json()) as Record<string, unknown>
    const a = db.alerts.find((x) => x.alertId === +params.id!)
    if (!a) return bad('Not found', 404)
    const fb = { feedbackId: Date.now(), alertId: +params.id!, parentUserId: userIdOf(request), isValidated: false, createdAt: now(), ...b }
    a.feedback = fb; persist() // alert_id UNIQUE: التقييم الجديد بيستبدل القديم (upsert)
    return json(request, fb, 201)
  }),
  http.delete(A('/alerts/:id/feedback'), ({ params }) => { const a = db.alerts.find((x) => x.alertId === +params.id!); if (a) delete a.feedback; return noContent() }),

  // ===== AAC =====
  http.get(A('/children/:id/aac-cards'), ({ request }) => json(request, db.aac)),
  http.put(A('/children/:id/aac-cards/watch'), async ({ request }) => {
    const { cardIds } = (await request.json()) as { cardIds: number[] }
    if (cardIds.length !== 4) return bad('Validation failed', 400, { cardIds: [langOf(request) === 'en' ? 'Exactly 4 cards are required' : 'لازم 4 كروت بالظبط'] })
    db.aac.forEach((c) => { const i = cardIds.indexOf(c.cardId); c.showOnWatchOled = i > -1; c.displayOrder = i > -1 ? i + 1 : 0 })
    return noContent()
  }),

  // ===== الساعة =====
  http.get(A('/children/:id/device'), ({ request }) => json(request, db.device)),
  http.patch(A('/devices/:id/settings'), async ({ request }) => {
    const b = (await request.json()) as Record<string, unknown>
    if (b.features) b.features = { ...db.device.features, ...(b.features as object) }
    Object.assign(db.device, b); persist(); return json(request, db.device)
  }),
  http.post(A('/devices/:id/sync'), async ({ request }) => { await delay(700); db.device.lastSyncAt = now(); persist(); return json(request, db.device) }),
  http.get(A('/children/:id/audio'), () => HttpResponse.json(db.audio)),
  http.post(A('/children/:id/audio'), async ({ request }) => {
    const fd = await request.formData(); await delay(600)
    const f = { audioId: Date.now(), uploadedByUserId: userIdOf(request), childId: 1, audioType: 'Calming', title: String(fd.get('title') ?? 'audio'), fileUrl: '#', durationSeconds: 30, defaultVolume: 40, isSynced: false }
    db.audio = [f]; persist(); return HttpResponse.json(f, { status: 201 })
  }),
  http.delete(A('/audio/:id'), () => { db.audio = []; return noContent() }),

  // ===== المناطق الآمنة =====
  http.get(A('/children/:id/safe-zones'), ({ request }) => json(request, db.zones)),
  http.post(A('/children/:id/safe-zones'), async ({ request }) => {
    const z = { ...((await request.json()) as object), zoneId: Date.now(), childId: 1, createdByUserId: userIdOf(request) } as never
    db.zones.push(z); persist(); return json(request, z, 201)
  }),
  http.put(A('/safe-zones/:id'), async ({ params, request }) => {
    const i = db.zones.findIndex((z) => z.zoneId === +params.id!); if (i < 0) return bad('Not found', 404)
    db.zones[i] = { ...db.zones[i], ...((await request.json()) as object) }; persist(); return json(request, db.zones[i])
  }),
  http.get(A('/children/:id/location/latest'), () => HttpResponse.json({ locationId: 1, deviceId: 1, latitude: 30.0405, longitude: 31.2102, accuracyMeters: 8, recordedAt: now() })),

  // ===== الأدوية =====
  http.get(A('/children/:id/medications/today'), ({ request }) => json(request, db.meds)),
  http.patch(A('/medication-logs/:id'), async ({ params, request }) => {
    const { status } = (await request.json()) as { status: string }
    const d = db.meds.find((m) => m.log.medLogId === +params.id!)
    if (d) Object.assign(d.log, { status, administeredAt: status === 'Taken' ? now() : undefined })
    return noContent()
  }),

  // ===== الشات (RAG) =====
  http.post(A('/chat/sessions'), async ({ request }) => {
    const uid = userIdOf(request)
    return json(request, { sessionId: uid, userId: uid, startedAt: now(), ...((await request.json()) as object) }, 201)
  }),
  http.get(A('/chat/sessions/:id/messages'), ({ params, request }) => json(request, db.chat[+params.id!] ?? [])),
  http.delete(A('/chat/sessions/:id/messages'), ({ params }) => { db.chat[+params.id!] = []; return noContent() }),
  http.post(A('/chat/sessions/:id/messages'), async ({ params, request }) => {
    const sid = +params.id!, { content } = (await request.json()) as { content: string }
    const list = (db.chat[sid] ??= [])
    list.push({ messageId: Date.now(), sessionId: sid, senderType: 'User', content, disclaimerShown: false, createdAt: now() })
    await delay(800)
    const rules = userIdOf(request) === 2 ? DOCTOR_BOT : PARENT_BOT
    const hit = rules.find(([re]) => re.test(content))
    const reply = {
      messageId: Date.now() + 1, sessionId: sid, senderType: 'Assistant', disclaimerShown: true, createdAt: now(),
      content: hit?.[1] ?? FALLBACK[userIdOf(request) === 2 ? 2 : 1],
      sources: (hit?.[2] ?? []).map((id) => ({ ...db.sources.find((s) => s.sourceId === id)!, relevanceScore: 0.9 })),
    }
    list.push(reply); persist()
    return json(request, reply, 201)
  }),

  // ===== المكتبة =====
  http.get(A('/library/materials'), ({ request }) => json(request, db.books)),
  http.get(A('/users/me/library'), ({ request }) => json(request, db.library[userIdOf(request)])),
  http.put(A('/users/me/library/saved/:id'), ({ params, request }) => {
    const s = db.library[userIdOf(request)], id = +params.id!
    s.savedIds = s.savedIds.includes(id) ? s.savedIds.filter((x) => x !== id) : [...s.savedIds, id]
    return noContent()
  }),
  http.post(A('/users/me/library/progress/:id'), ({ params, request }) => {
    const s = db.library[userIdOf(request)], id = +params.id!
    s.progress[id] = Math.min(100, (s.progress[id] ?? 0) + 25)
    return noContent()
  }),

  // ===== بوابة الطبيب =====
  http.get(A('/doctor/patients'), ({ request }) => json(request, db.patients)),
  http.get(A('/doctor/patients/:id'), ({ params, request }) => {
    const p = db.patients.find((x) => x.childId === +params.id!)
    return p ? json(request, p) : bad('Not found', 404)
  }),
  http.get(A('/doctor/patients/:id/trends'), ({ params, request }) => {
    const p = db.patients.find((x) => x.childId === +params.id!)
    return json(request, {
      hrSeries: hrSeries(Number(p?.heartRateBpm ?? 78)), sleepMinutes: [420, 455, 470, 440, 500, 495, 490], repetitiveEpisodes: [2, 1, 3, 4, 1, 0, 1],
      triggers: [
        { label: { ar: 'أصوات عالية (الفسحة)', en: 'Loud sounds (recess)' }, percent: 62 }, { label: { ar: 'تغيير الروتين', en: 'Routine change' }, percent: 21 },
        { label: { ar: 'الزحام', en: 'Crowds' }, percent: 12 }, { label: { ar: 'غير محدد', en: 'Unspecified' }, percent: 5 },
      ],
    })
  }),
  http.get(A('/doctor/patients/:id/notes'), ({ params, request }) => json(request, db.notes.filter((n) => n.childId === +params.id!))),
  http.post(A('/doctor/patients/:id/notes'), async ({ params, request }) => {
    const n = { noteId: Date.now(), childId: +params.id!, authorUserId: userIdOf(request), createdAt: now(), ...((await request.json()) as object) }
    db.notes.unshift(n); persist(); return json(request, n, 201)
  }),
  http.get(A('/doctor/appointments'), ({ request }) => json(request, db.appointments)),
  http.patch(A('/doctor/appointments/:id/check-in'), ({ params }) => { const a = db.appointments.find((x) => x.appointmentId === +params.id!); if (a) a.checkedIn = true; return noContent() }),
  http.get(A('/doctor/alerts'), ({ request }) => json(request, db.medAlerts)),
  http.patch(A('/doctor/alerts/:id/review'), ({ params }) => { const a = db.medAlerts.find((x) => x.alertId === +params.id!); if (a) a.reviewed = true; return noContent() }),
  http.get(A('/doctor/prescriptions'), ({ request }) => {
    const pid = new URL(request.url).searchParams.get('patientId')
    return json(request, pid ? db.rx.filter((r) => r.childId === +pid) : db.rx)
  }),
  http.get(A('/doctor/labs'), ({ request }) => {
    const pid = new URL(request.url).searchParams.get('patientId')
    return json(request, pid ? db.labs.filter((r) => r.childId === +pid) : db.labs)
  }),
]
