import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <div style="text-align: center; padding: 50px;">
      <h1>🏦 BTG Investment Platform</h1>
      <p>Plataforma de inversión BTG funcionando correctamente</p>
      <p>Angular {{ angularVersion }} | TypeScript</p>
    </div>
  `,
  styles: [`
    h1 {
      color: #1976d2;
      font-size: 3rem;
      margin-bottom: 20px;
    }
    p {
      font-size: 1.2rem;
      margin: 10px 0;
    }
  `]
})
export class AppComponent {
  angularVersion = '18+';
}
