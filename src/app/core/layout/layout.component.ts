import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SmartHomeService } from '../services/smart-home.service';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
})
export class LayoutComponent {
  private readonly smartHome = inject(SmartHomeService);

  readonly unreadAlerts = this.smartHome.unreadAlerts;

  readonly navItems = [
    { path: '/dashboard', icon: 'bi-speedometer2', label: 'Панель' },
    { path: '/devices', icon: 'bi-cpu', label: 'Пристрої' },
    { path: '/rooms', icon: 'bi-grid-3x3-gap', label: 'Кімнати' },
    { path: '/energy', icon: 'bi-lightning-charge', label: 'Енергія' },
    { path: '/alerts', icon: 'bi-bell', label: 'Сповіщення' },
  ];
}
