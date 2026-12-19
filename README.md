# AssistiveCare AI — الويب (React)

بوابتين في تطبيق واحد: **بوابة ولي الأمر** و**البوابة الطبية للدكتور**، عربي وإنجليزي، جاهزين يتربطوا بالـ API بتاع **ASP.NET Core**.

- الديمو المباشر: https://a7med953.github.io/assistivecare-ai/
- حسابات الديمو: `sara@example.com` (ولي أمر) و `dr.khaled@clinic.com` (طبيب)، وأي كلمة سر 6 حروف أو أكتر.

## التشغيل

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # بيطلع dist/
```

## الحالة دلوقتي: بيانات وهمية

لحد ما الـ backend يخلص، كل الطلبات بيرد عليها **سيرفر وهمي (MSW)** جوه المتصفح، بنفس شكل الـ API المتفق عليه بالظبط.
البيانات في `src/testing/mocks/db.ts`، والتعديلات بتتحفظ في `localStorage`.

## الربط مع .NET (لما الـ API يجهز)

1. في `.env.development` غيّر `VITE_USE_MOCKS=false`.
2. اكتب عنوان سيرفر الـ .NET في `VITE_DOTNET_URL` (مثلًا `https://localhost:7001`).
3. `npm run dev` — الـ Vite proxy بيحوّل `/api` و `/hubs` للسيرفر، فمفيش مشاكل CORS.

مش محتاج تغيّر أي كود تاني. المطلوب من الـ backend:

- JSON بـ **camelCase** (الافتراضي في System.Text.Json) والـ enums كنصوص (`JsonStringEnumConverter`).
- **JWT Bearer**: `POST /api/auth/login` يرجّع `{ accessToken, refreshToken, expiresAt, user }`، و `POST /api/auth/refresh`.
- الأخطاء بشكل **ProblemDetails** (RFC 7807) — الواجهة بتعرض `title` / `detail` / `errors`.
- **اللغة**: الواجهة بتبعت `Accept-Language: ar` أو `en`، والـ backend يرجّع النصوص باللغة دي (RequestLocalization).
- **SignalR** على `/hubs/telemetry`: السيرفر يبعت `ReadingReceived`، والعميل بينادي `JoinChild(childId)`.

## الـ Endpoints اللي الواجهة بتستخدمها (54)

| Method | Path |
|---|---|
| `POST` | `/api/auth/login` |
| `POST` | `/api/auth/refresh` |
| `GET` | `/api/users/me` |
| `PATCH` | `/api/users/me` |
| `GET` | `/api/users/me/settings` |
| `PUT` | `/api/users/me/settings` |
| `GET` | `/api/children` |
| `GET` | `/api/children/:id` |
| `GET` | `/api/children/:id/emergency-contacts` |
| `GET` | `/api/children/:id/health-activities` |
| `GET` | `/api/children/:id/dashboard` |
| `GET` | `/api/children/:id/readings/latest` |
| `GET` | `/api/children/:id/analytics/correlation` |
| `GET` | `/api/children/:id/analytics/triggers` |
| `GET` | `/api/children/:id/stress-events` |
| `GET` | `/api/children/:id/reports` |
| `POST` | `/api/children/:id/reports` |
| `GET` | `/api/children/:id/alerts` |
| `PATCH` | `/api/alerts/:id/acknowledge` |
| `POST` | `/api/alerts/:id/feedback` |
| `DELETE` | `/api/alerts/:id/feedback` |
| `GET` | `/api/children/:id/aac-cards` |
| `PUT` | `/api/children/:id/aac-cards/watch` |
| `GET` | `/api/children/:id/device` |
| `PATCH` | `/api/devices/:id/settings` |
| `POST` | `/api/devices/:id/sync` |
| `GET` | `/api/children/:id/audio` |
| `POST` | `/api/children/:id/audio` |
| `DELETE` | `/api/audio/:id` |
| `GET` | `/api/children/:id/safe-zones` |
| `POST` | `/api/children/:id/safe-zones` |
| `PUT` | `/api/safe-zones/:id` |
| `GET` | `/api/children/:id/location/latest` |
| `GET` | `/api/children/:id/medications/today` |
| `PATCH` | `/api/medication-logs/:id` |
| `POST` | `/api/chat/sessions` |
| `GET` | `/api/chat/sessions/:id/messages` |
| `DELETE` | `/api/chat/sessions/:id/messages` |
| `POST` | `/api/chat/sessions/:id/messages` |
| `GET` | `/api/library/materials` |
| `GET` | `/api/users/me/library` |
| `PUT` | `/api/users/me/library/saved/:id` |
| `POST` | `/api/users/me/library/progress/:id` |
| `GET` | `/api/doctor/patients` |
| `GET` | `/api/doctor/patients/:id` |
| `GET` | `/api/doctor/patients/:id/trends` |
| `GET` | `/api/doctor/patients/:id/notes` |
| `POST` | `/api/doctor/patients/:id/notes` |
| `GET` | `/api/doctor/appointments` |
| `PATCH` | `/api/doctor/appointments/:id/check-in` |
| `GET` | `/api/doctor/alerts` |
| `PATCH` | `/api/doctor/alerts/:id/review` |
| `GET` | `/api/doctor/prescriptions` |
| `GET` | `/api/doctor/labs` |

الأنواع (الـ DTOs) كلها في `src/types/api.ts` ومطابقة لجداول قاعدة البيانات بتاعة كريم. الحقول المكتوب جنبها «مقترح» مش موجودة في الـ schema لسه.

## هيكل المشروع (bulletproof-react)

```
src/
├── app/            # الراوتر، الـ providers، والصفحات (routes/parent, routes/doctor, routes/auth)
├── components/     # مكونات مشتركة: ui, charts, layouts, errors
├── features/       # كل ميزة لوحدها: api/ (React Query hooks) + components/
│   ├── auth  alerts  aac  analytics  chat  children  device
│   ├── doctor  library  medications  monitoring  safe-zones  users  reports
├── config/         # env + paths
├── lib/            # api-client (axios + JWT), i18n, auth-store, query-client, signalr
├── locales/        # ar.ts + en.ts (كل نصوص الواجهة)
├── styles/         # Tailwind v4 + تصميم الديمو
├── testing/mocks/  # السيرفر الوهمي (MSW)
└── types/          # أنواع الـ API
```

قاعدة: الصفحة في `app/routes` بتستخدم hooks من `features/*/api` بس، ومحدش بينادي axios مباشرة من صفحة.

## التقنيات

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router 7 · TanStack Query 5 · axios · Zustand · React Hook Form + Zod · SignalR · MSW · lucide-react

## النشر

أي push على `main` بيبني الموقع ويرفعه على GitHub Pages أوتوماتيك (`.github/workflows/deploy.yml`).
