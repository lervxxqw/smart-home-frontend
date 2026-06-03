import { Component, computed, inject, signal } from '@angular/core';
import { SmartHomeService } from '../../core/services/smart-home.service';
import { DeviceStatus, DeviceType } from '../../core/models/smart-home.models';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-devices',
  imports: [DatePipe],
  templateUrl: './devices.component.html',
  styleUrl: './devices.component.scss',
})
export class DevicesComponent {
  readonly smartHome = inject(SmartHomeService);

  readonly filterType = signal<DeviceType | 'all'>('all');
  readonly filterStatus = signal<DeviceStatus | 'all'>('all');
  readonly searchQuery = signal('');

  readonly devices = computed(() => {
    let list = this.smartHome.devices();
    const type = this.filterType();
    const status = this.filterStatus();
    const query = this.searchQuery().toLowerCase();

    if (type !== 'all') list = list.filter((d) => d.type === type);
    if (status !== 'all') list = list.filter((d) => d.status === status);
    if (query) list = list.filter((d) => d.name.toLowerCase().includes(query) || d.roomName.toLowerCase().includes(query));

    return list;
  });

  getDeviceIcon = this.smartHome.getDeviceIcon.bind(this.smartHome);

  readonly typeOptions: { value: DeviceType | 'all'; label: string }[] = [
    { value: 'all', label: 'Усі типи' },
    { value: 'light', label: 'Освітлення' },
    { value: 'thermostat', label: 'Клімат' },
    { value: 'camera', label: 'Камери' },
    { value: 'lock', label: 'Замки' },
    { value: 'sensor', label: 'Датчики' },
    { value: 'plug', label: 'Розетки' },
    { value: 'blinds', label: 'Жалюзі' },
  ];

  statusLabel(status: DeviceStatus): string {
    const map: Record<DeviceStatus, string> = {
      online: 'Онлайн',
      offline: 'Офлайн',
      warning: 'Попередження',
    };
    return map[status];
  }
}
