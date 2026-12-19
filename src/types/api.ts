// أنواع البيانات مطابقة لـ schema قاعدة البيانات (docs/backend/database-mapping.drawio).
// ASP.NET Core بيرجّع JSON بـ camelCase افتراضيًا (System.Text.Json)،
// فـ heart_rate_bpm في الجدول = heartRateBpm هنا.
// الـ enums نصوص، بشرط إن الـ backend يفعّل JsonStringEnumConverter.

export type ID = number

// ===== 1. Users, RBAC & Notifications =====
export type RoleName = 'Parent' | 'Doctor' | 'Caregiver' | 'Admin'
export interface User {
  userId: ID; roleId: ID; role?: RoleName; fullName: string; email: string
  phoneNumber?: string; isActive: boolean; createdAt: string; lastLoginAt?: string
}
export interface AuthResponse { accessToken: string; refreshToken?: string; expiresAt: string; user: User }
export type AlertType = 'Stress' | 'Geofence' | 'Fall' | 'Sos' | 'Battery' | 'Medication' | 'Anomaly'
export interface NotificationPreference {
  preferenceId: ID; userId: ID; alertType: AlertType; pushEnabled: boolean; smsEnabled: boolean
  emailEnabled: boolean; startTime?: string; endTime?: string
}

// ===== 2. Child, Care & AAC =====
export interface Child {
  childId: ID; fullName: string; dateOfBirth: string; gender: 'Male' | 'Female'
  sensoryProfile?: string; dietaryPreferences?: string; medicalNotes?: string
  foodAllergies?: string[] // ChildFoodAllergy
  // حقول مقترحة للـ backend (مش في الـ schema لسه): بتظهر في ملف الطفل
  school?: string; diagnosis?: string; bloodType?: string; weightKg?: number; heightCm?: number
  sensitivities?: string[]; zoneName?: string; status?: string
}
export interface EmergencyContact { contactId: ID; childId: ID; contactName: string; relationship: string; phoneNumber: string; priorityOrder: number }
export interface ChildCaregiverAssignment { userId: ID; childId: ID; relationshipType: 'Parent' | 'Doctor' | 'Caregiver' | 'Teacher'; isAuthorized: boolean; assignedAt: string }
export type AacCategory = 'Needs' | 'Feelings' | 'Activities' | 'Answers' | 'Places'
export interface AacCard {
  cardId: ID; childId: ID; labelArabic: string; category: AacCategory; iconUrl?: string
  audioUrl?: string; showOnWatchOled: boolean; displayOrder: number
}
export interface AacLog { aacLogId: ID; childId: ID; cardId: ID; sourceDevice: 'Watch' | 'Mobile' | 'Web'; pressedAt: string }

// ===== 3. Smartwatch, Telemetry & Safe Zones =====
export interface Smartwatch {
  deviceId: ID; childId: ID; serialNumber: string; firmwareVersion: string; batteryLevel: number
  connectivityStatus: 'Online' | 'Offline' | 'Syncing'; lastSyncAt?: string
  vibrationEnabled: boolean; vibrationIntensity: 'Low' | 'Medium' | 'High'; audioEnabled: boolean
  isLostMode: boolean; emergencyDisplayText?: string
  // مقترح: رقم الطوارئ على شاشة الضياع + مستوى الصوت + معلومات الحالة
  emergencyPhone?: string; audioVolume?: number; model?: string; signalStrength?: number; storageUsedPct?: number
  features?: { fallDetection: boolean; unusualMovement: boolean; gentleAlerts: boolean; continuousGps: boolean; schoolMode: boolean }
}
export interface PhysiologicalReading {
  readingId: ID; deviceId: ID; heartRateBpm: number; hrvRmssd: number; gsrEdaValue: number
  skinTemp: number; noiseLevelDb: number; recordedAt: string; syncedAt?: string
}
export interface MovementReading {
  movementId: ID; deviceId: ID; accelX: number; accelY: number; accelZ: number
  gyroX: number; gyroY: number; gyroZ: number; activityLabel: 'Resting' | 'Walking' | 'Running' | 'Repetitive' | 'Fall'; recordedAt: string
}
export interface LocationLog { locationId: ID; deviceId: ID; latitude: number; longitude: number; accuracyMeters: number; recordedAt: string }
export interface SafeZone {
  zoneId: ID; childId: ID; createdByUserId: ID; zoneName: string
  centerLat: number; centerLng: number; radiusMeters: number; isActive: boolean
}
export interface WatchAudioFile {
  audioId: ID; uploadedByUserId: ID; childId: ID; audioType: 'Calming' | 'Voice' | 'Music'
  title: string; fileUrl: string; durationSeconds: number; defaultVolume: number; isSynced: boolean
}

// ===== 4. AI, Alerts & Feedback =====
export type StressState = 'Calm' | 'Elevated' | 'High'
export type Trigger = 'Noise' | 'SilentStress' | 'Movement' | 'RoutineChange' | 'Unknown'
export interface AiAnalysisResult {
  analysisId: ID; modelId: ID; readingId: ID; stressState: StressState; predictedTrigger: Trigger
  confidenceScore: number; isAnomaly: boolean; anomalyScore: number; analyzedAt: string
}
export interface ChildBaseline {
  baselineId: ID; childId: ID; avgRestingHr: number; hrStdDev: number; avgGsr: number; gsrStdDev: number
  avgSkinTemp: number; sampleCount: number; isCalibrated: boolean; lastUpdatedAt: string
}
export type Severity = 'Info' | 'Warning' | 'Critical'
export interface Alert {
  alertId: ID; zoneId?: ID; analysisId?: ID; recipientUserId?: ID; alertType: AlertType
  severity: Severity; status: 'New' | 'Acknowledged' | 'Resolved'; latitude?: number; longitude?: number
  title: string; message: string; createdAt: string; resolvedAt?: string
  feedback?: ParentFeedback
}
export type ObservedState = 'Calm' | 'MildStress' | 'Meltdown' | 'PhysicalActivity' | 'Sleeping'
export interface ParentFeedback {
  feedbackId: ID; alertId: ID; parentUserId: ID; isAccurate: boolean
  actualObservedState?: ObservedState; notes?: string; isValidated: boolean; createdAt: string
}

// ===== 5. Medications =====
export interface MedicationSchedule {
  medicationId: ID; createdByUserId: ID; childId: ID; medicationName: string; dosage: string
  frequency: string; startDate: string; endDate?: string; isActive: boolean
  reminderTimes: string[] // MedicationReminderTime
}
export interface MedicationLog {
  medLogId: ID; medicationId: ID; confirmedByUserId?: ID; scheduledTime: string
  status: 'Pending' | 'Taken' | 'Missed' | 'Skipped'; administeredAt?: string; notes?: string
}

// ===== 6. RAG Chatbot, Library & Reports =====
export interface KnowledgeSource { sourceId: ID; title: string; authorPublisher: string; domainCategory: string; sourceUrl?: string; isVerified: boolean }
export interface ChatSession { sessionId: ID; userId: ID; childId?: ID; consultationCategory: 'Behavior' | 'Medical' | 'Nutrition' | 'Sleep' | 'General'; startedAt: string; lastMessageAt?: string }
export interface ChatMessage {
  messageId: ID; sessionId: ID; senderType: 'User' | 'Assistant'; content: string
  disclaimerShown: boolean; createdAt: string
  sources?: (KnowledgeSource & { relevanceScore: number })[] // ChatMessageSource
}
export interface EducationalMaterial {
  materialId: ID; title: string; category: string; contentType: 'Book' | 'Article' | 'Video' | 'Guide'
  summary: string; contentUrl?: string; sources?: KnowledgeSource[]
  author?: string; pages?: number; level?: string; color?: string; chapters?: string[]
}
// حالة المستخدم في المكتبة (محفوظات + تقدّم القراءة)
export interface LibraryState { savedIds: ID[]; progress: Record<ID, number> }
export interface ExportedReport {
  reportId: ID; generatedByUserId: ID; childId?: ID; reportType: 'Stress' | 'Medication' | 'Location' | 'Full'
  fileFormat: 'Pdf' | 'Csv'; startDate: string; endDate: string; fileUrl: string; generatedAt: string
}

// ===== شكل أخطاء .NET (RFC 7807 ProblemDetails) =====
export interface ProblemDetails {
  type?: string; title?: string; status?: number; detail?: string; traceId?: string
  errors?: Record<string, string[]> // ValidationProblemDetails
}
export interface Paged<T> { items: T[]; page: number; pageSize: number; totalCount: number }

// رسالة SignalR للقراءات اللحظية
export interface LiveReadingMessage { reading: PhysiologicalReading; analysis?: AiAnalysisResult }

// ===== لوحة التحكم والتحليلات (مقترح) =====
export interface Insight { title: string; text: string }
export interface DashboardSummary {
  steps: number; stepsDeltaPct: number; insights: Insight[]
  hrSeries: { at: string; bpm: number }[] // آخر 12 ساعة
}
export interface HealthActivity { activityId: ID; childId: ID; title: string; date: string; status: 'Done' | 'Upcoming' }
export interface CorrelationPoint { hour: string; noiseDb: number; movement: number; episode: boolean }
export interface TriggerStat { trigger: Trigger; percent: number }
export interface StressEvent { eventId: ID; childId: ID; occurredAt: string; stressState: StressState; trigger: Trigger; heartRateBpm: number; noiseLevelDb: number }
export interface UserSettings { notificationToggles: boolean[] }

// ===== بوابة الطبيب (مقترح) =====
export type Risk = 'High' | 'Medium' | 'Low'
export interface Patient {
  childId: ID; fullName: string; age: number; gender: 'Male' | 'Female'; diagnosis: string; parentName: string
  heartRateBpm: number; risk: Risk; flag: string; nextVisitAt: string; fileNo: string
  bloodType: string; weightKg: number; heightCm: number; allergy: string; sensory: string; spo2: number; skinTemp: number; sleepHours: number
}
export interface PatientTrends { hrSeries: { at: string; bpm: number }[]; sleepMinutes: number[]; repetitiveEpisodes: number[]; triggers: { label: string; percent: number }[] }
export interface Appointment { appointmentId: ID; childId: ID; patientName: string; startsAt: string; kind: string; mode: 'Clinic' | 'Online'; checkedIn: boolean }
export interface MedicalAlert { alertId: ID; childId: ID; patientName: string; severity: Severity; message: string; createdAt: string; reviewed: boolean }
export interface Prescription { medicationId: ID; childId: ID; patientName: string; medicationName: string; dosage: string; startDate: string; isActive: boolean; adherencePct: number }
export interface LabResult { labId: ID; childId: ID; patientName: string; testName: string; takenAt: string; result: string; status: 'Normal' | 'Abnormal' | 'Pending' }
export interface ClinicalNote { noteId: ID; childId: ID; authorUserId: ID; content: string; createdAt: string }
