// كل مسارات الصفحات في مكان واحد، عشان محدش يكتب path بإيده
export const paths = {
  login: '/login',
  parent: {
    root: '/parent', dashboard: '/parent/dashboard', monitor: '/parent/monitor', analytics: '/parent/analytics', alerts: '/parent/alerts',
    safety: '/parent/safety', child: '/parent/child', aac: '/parent/aac', calming: '/parent/calming', devices: '/parent/devices',
    assistant: '/parent/assistant', library: '/parent/library', reports: '/parent/reports', settings: '/parent/settings',
  },
  doctor: {
    root: '/doctor', overview: '/doctor/overview', patients: '/doctor/patients', patient: (id: number | string) => `/doctor/patients/${id}`,
    appointments: '/doctor/appointments', alerts: '/doctor/alerts', rx: '/doctor/rx', labs: '/doctor/labs', reports: '/doctor/reports',
    ai: '/doctor/ai', library: '/doctor/library', settings: '/doctor/settings',
  },
} as const
