import {
  ApplicationConfig,
  Injectable,
  inject,
  provideAppInitializer,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy, provideRouter } from '@angular/router';
import { LucideIconConfig } from 'lucide-angular';
import { routes } from './app.routes';
import { credentialsInterceptor } from './core/interceptors/credentials.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { AuthService } from './core/services/auth.service';
import { ThemeService } from './core/services/theme.service';

@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const routeTitle = this.buildTitle(snapshot);
    this.title.setTitle(routeTitle ? `${routeTitle} — VaultFlow` : 'VaultFlow — Document Workspace');
  }
}

export function provideLucideDefaults(): LucideIconConfig {
  const config = new LucideIconConfig();
  config.strokeWidth = 1.75;
  return config;
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([credentialsInterceptor, errorInterceptor])),
    provideAppInitializer(() => {
      inject(ThemeService).init();
      return inject(AuthService).initialize();
    }),
    { provide: TitleStrategy, useClass: AppTitleStrategy },
    { provide: LucideIconConfig, useFactory: provideLucideDefaults },
  ],
};
