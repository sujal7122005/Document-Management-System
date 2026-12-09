import { ChangeDetectionStrategy, Component, HostListener, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Upload,
  X,
  LucideAngularModule,
} from 'lucide-angular';
import { User } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth.service';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen bg-ink-50 text-ink-900">
      @if (mobileMenuOpen()) {
        <div
          class="fixed inset-0 z-40 bg-ink-950/60 backdrop-blur-[1px] lg:hidden"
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
            class="flex items-center gap-2.5 text-white focus-visible:outline-none focus-visible:shadow-focus rounded-lg"
          >
            <span
              class="flex h-8 w-8 items-center justify-center rounded-lg bg-cobalt-600 text-white shadow-card"
            >
              <lucide-icon [img]="fileIcon" [size]="18" [strokeWidth]="1.75" />
            </span>
            <span class="flex flex-col leading-none">
              <span class="font-display text-[15px] font-bold tracking-tight">Spreadme</span>
              <span class="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-400">
                Document Hub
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

        <div class="border-t border-white/10 p-3">
          @if (activeUser(); as user) {
            <div class="flex items-center gap-3 rounded-lg bg-[#151C32] px-3 py-2.5">
              <div
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cobalt-600 font-display text-xs font-semibold text-white"
              >
                {{ initialsOf(user.name) }}
              </div>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-white">{{ user.name }}</p>
                <div class="flex items-center gap-1 text-[11px] text-ink-400">
                  @if (user.role === 'admin') {
                    <lucide-icon [img]="shieldIcon" [size]="11" [strokeWidth]="1.75" class="text-saffron-500" />
                    <span class="text-saffron-500">Admin</span>
                  } @else {
                    <span>Member</span>
                  }
                </div>
              </div>
              <button
                type="button"
                (click)="handleLogout()"
                aria-label="Sign out"
                title="Sign out"
                class="rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:shadow-focus"
              >
                <lucide-icon [img]="logoutIcon" [size]="16" [strokeWidth]="1.75" />
              </button>
            </div>
          } @else {
            <div class="rounded-lg bg-[#151C32] px-3 py-2.5 text-xs text-ink-400">
              Spreadme Workspace
            </div>
          }
        </div>
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <header
          class="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-ink-200 bg-white px-4 lg:px-6"
        >
          <div class="flex items-center gap-3">
            <button
              type="button"
              (click)="openMobileMenu()"
              aria-label="Open navigation menu"
              class="inline-flex h-9 w-9 items-center justify-center rounded-button border border-ink-200 text-ink-600 hover:bg-ink-50 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus lg:hidden"
            >
              <lucide-icon [img]="menuIcon" [size]="18" [strokeWidth]="1.75" />
            </button>
            <span class="font-display text-sm font-semibold text-ink-900 lg:text-[15px]">
              Spreadme Document Management
            </span>
          </div>

          <a routerLink="/documents/upload">
            <app-button variant="primary" size="sm">
              <lucide-icon [img]="uploadIcon" [size]="15" [strokeWidth]="1.75" />
              <span>Upload document</span>
            </app-button>
          </a>
        </header>

        <main class="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 lg:px-6">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class AppShellComponent {
  private readonly authService = inject(AuthService);

  readonly currentUser = input<User | null>(null);
  readonly logoutRequested = output<void>();

  protected readonly activeUser = computed(() => this.currentUser() ?? this.authService.currentUser());
  protected readonly mobileMenuOpen = signal<boolean>(false);

  protected readonly menuIcon = Menu;
  protected readonly closeIcon = X;
  protected readonly uploadIcon = Upload;
  protected readonly logoutIcon = LogOut;
  protected readonly fileIcon = FileText;
  protected readonly shieldIcon = ShieldCheck;

  protected readonly navItems = [
    { label: 'Dashboard', route: '/dashboard', icon: LayoutDashboard, exact: true },
    { label: 'Documents', route: '/documents', icon: FileText, exact: false },
    { label: 'Categories', route: '/categories', icon: FolderKanban, exact: true },
  ];

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.mobileMenuOpen()) {
      this.closeMobileMenu();
    }
  }

  protected openMobileMenu(): void {
    this.mobileMenuOpen.set(true);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  protected handleLogout(): void {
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
