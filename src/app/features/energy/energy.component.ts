import { Component, computed, inject } from '@angular/core';
import { SmartHomeService } from '../../core/services/smart-home.service';

@Component({
  selector: 'app-energy',
  imports: [],
  templateUrl: './energy.component.html',
  styleUrl: './energy.component.scss',
})
export class EnergyComponent {
  readonly smartHome = inject(SmartHomeService);

  readonly energy = this.smartHome.energy;

  readonly maxHourlyKwh = computed(() =>
    Math.max(...this.energy().hourlyUsage.map((h) => h.kwh))
  );

  barHeight(kwh: number): number {
    const max = this.maxHourlyKwh();
    return max > 0 ? (kwh / max) * 100 : 0;
  }
}
