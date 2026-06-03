import { Component, computed, inject, signal } from '@angular/core';
import { SmartHomeService } from '../../core/services/smart-home.service';

@Component({
  selector: 'app-rooms',
  imports: [],
  templateUrl: './rooms.component.html',
  styleUrl: './rooms.component.scss',
})
export class RoomsComponent {
  readonly smartHome = inject(SmartHomeService);

  readonly selectedRoomId = signal<string | null>(null);

  readonly rooms = this.smartHome.rooms;
  readonly devices = this.smartHome.devices;

  readonly selectedRoom = computed(() => {
    const id = this.selectedRoomId();
    return id ? this.rooms().find((r) => r.id === id) : null;
  });

  readonly roomDevices = computed(() => {
    const id = this.selectedRoomId();
    if (!id) return [];
    return this.devices().filter((d) => d.roomId === id);
  });

  getDeviceIcon = this.smartHome.getDeviceIcon.bind(this.smartHome);

  selectRoom(roomId: string): void {
    this.selectedRoomId.set(roomId);
  }
}
