export type DeviceType =
  | 'light'
  | 'thermostat'
  | 'camera'
  | 'lock'
  | 'sensor'
  | 'plug'
  | 'blinds';

export type DeviceStatus = 'online' | 'offline' | 'warning';

export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface Room {
  id: string;
  name: string;
  icon: string;
  temperature: number;
  humidity: number;
  deviceCount: number;
}

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  roomId: string;
  roomName: string;
  status: DeviceStatus;
  isOn: boolean;
  value?: number;
  unit?: string;
  lastUpdated: Date;
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  roomName?: string;
  timestamp: Date;
  read: boolean;
}

export interface EnergySnapshot {
  currentKw: number;
  todayKwh: number;
  monthKwh: number;
  costToday: number;
  hourlyUsage: { hour: number; kwh: number }[];
}

export interface DashboardStats {
  totalDevices: number;
  onlineDevices: number;
  activeAlerts: number;
  avgTemperature: number;
  avgHumidity: number;
  energyTodayKwh: number;
}
