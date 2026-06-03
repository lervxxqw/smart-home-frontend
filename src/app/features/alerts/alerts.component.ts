import { Component, computed, inject, signal } from '@angular/core';
import { SmartHomeService } from '../../core/services/smart-home.service';
import { AlertSeverity } from '../../core/models/smart-home.models';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-alerts',
  imports: [DatePipe],
  templateUrl: './alerts.component.html',
  styleUrl: './alerts.component.scss',
})
export class AlertsComponent {
  readonly smartHome = inject(SmartHomeService);

  readonly filterSeverity = signal<AlertSeverity | 'all'>('all');
  readonly showUnreadOnly = signal(false);

  readonly alerts = computed(() => {
    let list = this.smartHome.alerts();
    const severity = this.filterSeverity();
    if (severity !== 'all') list = list.filter((a) => a.severity === severity);
    if (this.showUnreadOnly()) list = list.filter((a) => !a.read);
    return list.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  });

  severityLabel(severity: AlertSeverity): string {
    const map: Record<AlertSeverity, string> = {
      info: 'Інформація',
      warning: 'Попередження',
      critical: 'Критичне',
    };
    return map[severity];
  }
}
