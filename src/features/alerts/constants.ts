import { Activity, BatteryLow, HeartPulse, MapPinOff, Pill, Siren, Volume2 } from 'lucide-react'
import type { AlertType, Severity } from '@/types/api'

// لون وأيقونة كل نوع تنبيه
export const SEV_TONE: Record<Severity, 'red' | 'amb' | 'blu'> = { Critical: 'red', Warning: 'amb', Info: 'blu' }
export const ALERT_ICON: Record<AlertType, typeof Siren> = { Stress: Volume2, Geofence: MapPinOff, Anomaly: HeartPulse, Battery: BatteryLow, Sos: Siren, Fall: Activity, Medication: Pill }
