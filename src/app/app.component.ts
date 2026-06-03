import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SmartHomeService } from './core/services/smart-home.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
  styles: [':host { display: block; min-height: 100vh; }'],
})
export class AppComponent implements OnInit {
  private readonly smartHome = inject(SmartHomeService);

  ngOnInit(): void {
    this.smartHome.connectToBackend();
  }
}
