import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';

// PrimeNG services
import { MessageService } from 'primeng/api';
import { ConfirmationService } from 'primeng/api';

// Components
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    provideAnimations(),
    MessageService,
    ConfirmationService
    // PrimeNGConfig se provee automáticamente por PrimeNG
  ]
}).catch(err => console.error(err));
