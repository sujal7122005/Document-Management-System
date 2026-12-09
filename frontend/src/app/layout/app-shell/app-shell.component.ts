import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  ViewChild,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  Activity,
  ChevronDown,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  LucideAngularModule,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  Upload,
  X,
} from 'lucide-angular';
import { User } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen bg-ink-50 text-ink-900 transition-colors duration-150 dark:bg-[#070B16] dark:text-ink-100">
      @if (mobileMenuOpen()) {
        <div
          class="fixed inset-0 z-40 bg-ink-950/60 backdrop-blur-[2px] lg:hidden"
          (click)="closeMobileMenu()"
          aria-hidden="true"
        ></div>
      }

      <aside
        class="fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col bg-ink-950 text-ink-400 transition-transform duration-200 ease-out lg:static lg:translate-x-0"
        [class.-translate-x-full]="!mobileMenuOpen()"
        [class.translate-x-0]="mobileMenuOpen()"
        aria-label="Primary sidebar"
      >
        <div class="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <a
            routerLink="/dashboard"
            (click)="closeMobileMenu()"
            class="flex items-center gap-2.5 rounded-lg text-white focus-visible:outline-none focus-visible:shadow-focus"
          >
            <span
              class="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cobalt-500 to-cobalt-700 text-white shadow-card"
            >
              <lucide-icon [img]="fileIcon" [size]="18" [strokeWidth]="1.75" />
            </span>
            <span class="flex flex-col leading-none">
              <span class="font-display text-[15px] font-bold tracking-tight">VaultFlow</span>
              <span class="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-cobalt-300">
                Document Workspace
              </span>
            </span>
          </a>

          <button
            type="button"
            (click)="closeMobileMenu()"
            aria-label="Close navigation menu"
            class="rounded-lg p-1.5 text-ink-400 hover:bg-[#151C32] hover:text-white lg:hidden"
          >
            <lucide-icon [img]="closeIcon" [size]="18" [strokeWidth]="1.75" />
          </button>
        </div>

        <nav class="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
          @for (item of navItems; track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="bg-[#1C2542] text-white border-l-[3px] border-cobalt-400 pl-[9px]"
              [routerLinkActiveOptions]="{ exact: item.exact }"
              (click)="closeMobileMenu()"
              class="group flex items-center gap-3 rounded-lg border-l-[3px] border-transparent px-3 py-2.5 text-sm font-medium text-ink-400 transition-colors duration-150 hover:bg-[#151C32] hover:text-white focus-visible:outline-none focus-visible:shadow-focus"
            >
              <lucide-icon [img]="item.icon" [size]="18" [strokeWidth]="1.75" />
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>

        <div class="border-t border-white/10 px-4 py-3.5">
          <div class="flex items-center justify-between text-xs text-ink-500">
            <span class="font-medium text-ink-400">VaultFlow DMS</span>
            <span class="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-ink-400">v1.0</span>
          </div>
        </div>
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <header
          class="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-ink-200/80 bg-white/80 px-4 backdrop-blur-md transition-colors duration-150 dark:border-white/10 dark:bg-[#0B1020]/80 lg:px-6"
        >
          <div class="flex items-center gap-3">
            <button
              type="button"
              (click)="openMobileMenu()"
              aria-label="Open navigation menu"
              class="inline-flex h-9 w-9 items-center justify-center rounded-button border border-ink-200 text-ink-600 hover:bg-ink-50 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus dark:border-white/15 dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
            >
              <lucide-icon [img]="menuIcon" [size]="18" [strokeWidth]="1.75" />
            </button>
            <div class="flex items-center gap-2">
              <span class="font-display text-sm font-semibold text-ink-900 dark:text-white lg:text-[15px]">
                VaultFlow
              </span>
              <span class="hidden rounded-full border border-cobalt-500/20 bg-cobalt-50 px-2 py-0.5 text-[11px] font-medium text-cobalt-600 dark:bg-cobalt-500/15 dark:text-cobalt-300 sm:inline-flex">
                Workspace
              </span>
            </div>
          </div>

          <div class="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              (click)="themeService.toggle()"
              [attr.aria-label]="themeService.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
              [title]="themeService.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
              class="inline-flex h-9 w-9 items-center justify-center rounded-button border border-ink-200 bg-white text-ink-600 transition-colors hover:bg-ink-50 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus dark:border-white/15 dark:bg-[#151D35] dark:text-ink-300 dark:hover:bg-[#1C2644] dark:hover:text-white"
            >
              <lucide-icon
                [img]="themeService.theme() === 'dark' ? sunIcon : moonIcon"
                [size]="16"
                [strokeWidth]="1.75"
              />
            </button>

            <a routerLink="/documents/upload">
              <app-button variant="primary" size="sm">
                <lucide-icon [img]="uploadIcon" [size]="15" [strokeWidth]="1.75" />
                <span class="hidden sm:inline">Upload document</span>
                <span class="sm:hidden">Upload</span>
              </app-button>
            </a>

            @if (activeUser(); as user) {
              <div #profileMenuWrapper class="relative">
                <button
                  type="button"
                  (click)="toggleProfileMenu()"
                  aria-haspopup="menu"
                  [attr.aria-expanded]="profileMenuOpen()"
                  aria-label="Open profile menu"
                  class="flex items-center gap-2 rounded-full border border-ink-200 bg-white py-1 pl-1 pr-2.5 text-left transition-colors hover:bg-ink-50 focus-visible:outline-none focus-visible:shadow-focus dark:border-white/15 dark:bg-[#151D35] dark:hover:bg-[#1C2644]"
                >
                  <span
                    class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cobalt-500 to-cobalt-700 font-display text-[11px] font-semibold text-white"
                  >
                    {{ initialsOf(user.name) }}
                  </span>
                  <span class="hidden max-w-[120px] truncate text-xs font-semibold text-ink-900 dark:text-white sm:inline">
                    {{ user.name }}
                  </span>
                  <lucide-icon
                    [img]="chevronIcon"
                    [size]="14"
                    [strokeWidth]="1.75"
                    class="text-ink-400 transition-transform duration-150"
                    [class.rotate-180]="profileMenuOpen()"
                  />
                </button>

                @if (profileMenuOpen()) {
                  <div
                    role="menu"
                    class="absolute right-0 mt-2 w-64 origin-top-right rounded-card border border-ink-200 bg-white p-1.5 shadow-popover dark:border-white/10 dark:bg-[#0F1629]"
                  >
                    <div class="border-b border-ink-100 px-3 py-2.5 dark:border-white/10">
                      <div class="flex items-center justify-between gap-2">
                        <p class="truncate text-sm font-semibold text-ink-900 dark:text-white">
                          {{ user.name }}
                        </p>
                        @if (user.role === 'admin') {
                          <span class="inline-flex shrink-0 items-center gap-1 rounded-full bg-saffron-100 px-2 py-0.5 text-[10px] font-semibold text-saffron-700">
                            <lucide-icon [img]="shieldIcon" [size]="10" [strokeWidth]="1.75" />
                            Admin
                          </span>
                        } @else {
                          <span class="inline-flex shrink-0 rounded-full bg-cobalt-50 px-2 py-0.5 text-[10px] font-semibold text-cobalt-700 dark:bg-cobalt-500/15 dark:text-cobalt-300">
                            Member
                          </span>
                        }
                      </div>
                      <p class="mt-0.5 truncate text-xs text-ink-500 dark:text-ink-400">
                        {{ user.email }}
                      </p>
                    </div>

                    <div class="py-1">
                      <a
                        routerLink="/settings"
                        role="menuitem"
                        (click)="closeProfileMenu()"
                        class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-900 dark:text-ink-200 dark:hover:bg-white/5 dark:hover:text-white"
                      >
                        <lucide-icon [img]="settingsIcon" [size]="15" [strokeWidth]="1.75" class="text-ink-400" />
                        <span>Account Settings</span>
                      </a>

                      <a
                        routerLink="/activity"
                        role="menuitem"
                        (click)="closeProfileMenu()"
                        class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-900 dark:text-ink-200 dark:hover:bg-white/5 dark:hover:text-white"
                      >
                        <lucide-icon [img]="activityIcon" [size]="15" [strokeWidth]="1.75" class="text-ink-400" />
                        <span>Activity Log</span>
                      </a>
                    </div>

                    <div class="border-t border-ink-100 pt-1 dark:border-white/10">
                      <button
                        type="button"
                        role="menuitem"
                        (click)="handleLogout()"
                        class="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger-bg dark:hover:bg-danger/15"
                      >
                        <lucide-icon [img]="logoutIcon" [size]="15" [strokeWidth]="1.75" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </header>

        <main class="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 lg:px-6">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class AppShellComponent {
  @ViewChild('profileMenuWrapper') private profileMenuWrapper?: ElementRef<HTMLElement>;

  private readonly authService = inject(AuthService);
  protected readonly themeService = inject(ThemeService);

  readonly currentUser = input<User | null>(null);
  readonly logoutRequested = output<void>();

  protected readonly activeUser = computed(() => this.currentUser() ?? this.authService.currentUser());
  protected readonly mobileMenuOpen = signal<boolean>(false);
  protected readonly profileMenuOpen = signal<boolean>(false);

  protected readonly menuIcon = Menu;
  protected readonly closeIcon = X;
  protected readonly uploadIcon = Upload;
  protected readonly logoutIcon = LogOut;
  protected readonly fileIcon = FileText;
  protected readonly shieldIcon = ShieldCheck;
  protected readonly sunIcon = Sun;
  protected readonly moonIcon = Moon;
  protected readonly chevronIcon = ChevronDown;
  protected readonly settingsIcon = Settings;
  protected readonly activityIcon = Activity;

  protected readonly navItems = [
    { label: 'Dashboard', route: '/dashboard', icon: LayoutDashboard, exact: true },
    { label: 'Documents', route: '/documents', icon: FileText, exact: false },
    { label: 'Categories', route: '/categories', icon: FolderKanban, exact: true },
    { label: 'Activity Log', route: '/activity', icon: Activity, exact: true },
    { label: 'Settings', route: '/settings', icon: Settings, exact: true },
  ];

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.mobileMenuOpen()) {
      this.closeMobileMenu();
    }
    if (this.profileMenuOpen()) {
      this.closeProfileMenu();
    }
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    if (!this.profileMenuOpen()) return;
    const wrapper = this.profileMenuWrapper?.nativeElement;
    if (wrapper && !wrapper.contains(event.target as Node)) {
      this.closeProfileMenu();
    }
  }

  protected openMobileMenu(): void {
    this.mobileMenuOpen.set(true);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  protected toggleProfileMenu(): void {
    this.profileMenuOpen.update((v) => !v);
  }

  protected closeProfileMenu(): void {
    this.profileMenuOpen.set(false);
  }

  protected handleLogout(): void {
    this.closeProfileMenu();
    this.logoutRequested.emit();
    this.authService.logout().subscribe();
  }

  protected initialsOf(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }
}
