import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import {
  Alert,
  DashboardStats,
  Device,
  DeviceType,
  EnergySnapshot,
  Room,
} from '../models/smart-home.models';

const DEVICE_ICONS: Record<DeviceType, string> = {
  light: 'bi-lightbulb',
  thermostat: 'bi-thermometer-half',
  camera: 'bi-camera-video',
  lock: 'bi-lock',
  sensor: 'bi-broadcast',
  plug: 'bi-plug',
  blinds: 'bi-window',
};

type DeviceDto = Omit<Device, 'lastUpdated'> & { lastUpdated: string };
type AlertDto = Omit<Alert, 'timestamp'> & { timestamp: string };

interface SensorUpdateMessage {
  type: 'sensor-update';
  payload: {
    rooms: Room[];
    energy: Pick<EnergySnapshot, 'currentKw' | 'todayKwh'>;
    devices: DeviceDto[];
  };
}

@Injectable({ providedIn: 'root' })
export class SmartHomeService {
  private readonly http = inject(HttpClient);

  private readonly roomsSignal = signal<Room[]>([]);
  private readonly devicesSignal = signal<Device[]>([]);
  private readonly alertsSignal = signal<Alert[]>([]);
  private readonly energySignal = signal<EnergySnapshot>({
    currentKw: 0,
    todayKwh: 0,
    monthKwh: 0,
    costToday: 0,
    hourlyUsage: [],
  });

  readonly rooms = this.roomsSignal.asReadonly();
  readonly devices = this.devicesSignal.asReadonly();
  readonly alerts = this.alertsSignal.asReadonly();
  readonly energy = this.energySignal.asReadonly();

  readonly unreadAlerts = computed(() =>
    this.alertsSignal().filter((a) => !a.read).length
  );

  readonly dashboardStats = computed((): DashboardStats => {
    const devices = this.devicesSignal();
    const rooms = this.roomsSignal();
    const online = devices.filter((d) => d.status === 'online').length;
    const unread = this.alertsSignal().filter((a) => !a.read).length;

    if (rooms.length === 0) {
      return {
        totalDevices: devices.length,
        onlineDevices: online,
        activeAlerts: unread,
        avgTemperature: 0,
        avgHumidity: 0,
        energyTodayKwh: this.energySignal().todayKwh,
      };
    }

    const avgTemp = rooms.reduce((s, r) => s + r.temperature, 0) / rooms.length;
    const avgHum = rooms.reduce((s, r) => s + r.humidity, 0) / rooms.length;

    return {
      totalDevices: devices.length,
      onlineDevices: online,
      activeAlerts: unread,
      avgTemperature: Math.round(avgTemp * 10) / 10,
      avgHumidity: Math.round(avgHum),
      energyTodayKwh: this.energySignal().todayKwh,
    };
  });

  getDeviceIcon(type: DeviceType): string {
    return DEVICE_ICONS[type];
  }

  connectToBackend(): void {
    forkJoin({
      rooms: this.http.get<Room[]>('/api/rooms'),
      devices: this.http.get<DeviceDto[]>('/api/devices'),
      alerts: this.http.get<AlertDto[]>('/api/alerts'),
      energy: this.http.get<EnergySnapshot>('/api/energy'),
    }).subscribe({
      next: ({ rooms, devices, alerts, energy }) => {
        this.roomsSignal.set(rooms);
        this.devicesSignal.set(devices.map(parseDevice));
        this.alertsSignal.set(alerts.map(parseAlert));
        this.energySignal.set(energy);
      },
      error: (err) => console.error('Failed to load SmartHome data', err),
    });

    this.connectWebSocket();
  }

  toggleDevice(deviceId: string): void {
    this.http.patch<DeviceDto>(`/api/devices/${deviceId}/toggle`, {}).subscribe({
      next: (updated) => {
        const parsed = parseDevice(updated);
        this.devicesSignal.update((devices) =>
          devices.map((d) => (d.id === deviceId ? parsed : d))
        );
      },
      error: (err) => console.error('Failed to toggle device', err),
    });
  }

  markAlertRead(alertId: string): void {
    this.http.patch<AlertDto>(`/api/alerts/${alertId}/read`, {}).subscribe({
      next: (updated) => {
        const parsed = parseAlert(updated);
        this.alertsSignal.update((alerts) =>
          alerts.map((a) => (a.id === alertId ? parsed : a))
        );
      },
      error: (err) => console.error('Failed to mark alert read', err),
    });
  }

  markAllAlertsRead(): void {
    this.http.patch<AlertDto[]>('/api/alerts/read-all', {}).subscribe({
      next: (updated) => this.alertsSignal.set(updated.map(parseAlert)),
      error: (err) => console.error('Failed to mark all alerts read', err),
    });
  }

  private connectWebSocket(): void {
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${location.host}/ws`);

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data) as { type: string; payload?: SensorUpdateMessage['payload'] };
      if (message.type !== 'sensor-update' || !message.payload) return;

      const { rooms, energy, devices } = message.payload;
      this.roomsSignal.set(rooms);

      this.energySignal.update((e) => ({
        ...e,
        currentKw: energy.currentKw,
        todayKwh: energy.todayKwh,
      }));

      const updates = new Map(devices.map((d) => [d.id, parseDevice(d)]));
      this.devicesSignal.update((list) =>
        list.map((d) => updates.get(d.id) ?? d)
      );
    };

    ws.onclose = () => {
      setTimeout(() => this.connectWebSocket(), 5000);
    };
  }
}

function parseDevice(dto: DeviceDto): Device {
  return { ...dto, lastUpdated: new Date(dto.lastUpdated) };
}

function parseAlert(dto: AlertDto): Alert {
  return { ...dto, timestamp: new Date(dto.timestamp) };
}
