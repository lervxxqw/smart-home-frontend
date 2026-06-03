import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SmartHomeService } from '../../core/services/smart-home.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  readonly smartHome = inject(SmartHomeService);

  readonly stats = this.smartHome.dashboardStats;
  readonly rooms = this.smartHome.rooms;
  readonly devices = this.smartHome.devices;
  readonly alerts = this.smartHome.alerts;
  readonly energy = this.smartHome.energy;

  getDeviceIcon = this.smartHome.getDeviceIcon.bind(this.smartHome);

  readonly quickDevices = () =>
    this.devices().filter((d) => ['light', 'thermostat', 'plug'].includes(d.type)).slice(0, 6);
}
