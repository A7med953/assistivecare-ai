import { HubConnectionBuilder, LogLevel, type HubConnection } from '@microsoft/signalr'
import { useAuth } from './auth-store'

// اتصال واحد بـ SignalR Hub على .NET للقراءات والتنبيهات اللحظية.
// الـ backend المفروض يعمل Hub على /hubs/telemetry ويبعت:
//   "ReadingReceived" (LiveReadingMessage)  و  "AlertRaised" (Alert)
let conn: HubConnection | null = null
export function getTelemetryHub(): HubConnection {
  conn ??= new HubConnectionBuilder()
    .withUrl('/hubs/telemetry', { accessTokenFactory: () => useAuth.getState().accessToken ?? '' })
    .withAutomaticReconnect()
    .configureLogging(LogLevel.Warning)
    .build()
  return conn
}
