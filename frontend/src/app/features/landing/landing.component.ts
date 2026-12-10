import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderTree,
  Lock,
  LogIn,
  LucideAngularModule,
  Moon,
  ShieldCheck,
  Sun,
  UserPlus,
} from 'lucide-angular';
import { ThemeService } from '../../core/services/theme.service';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-ink-50 text-ink-900 transition-colors duration-150 dark:bg-[#070B16] dark:text-ink-100">
      <!-- Top Navbar -->
      <header
        class="sticky top-0 z-30 border-b border-ink-200/80 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-[#0B1020]/80"
      >
        <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <a routerLink="/" class="flex items-center gap-2.5">
            <span
              class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cobalt-500 to-cobalt-700 text-white shadow-card"
            >
              <lucide-icon [img]="logoIcon" [size]="18" [strokeWidth]="1.75" />
            </span>
            <div class="leading-none">
              <span class="font-display text-base font-bold tracking-tight text-ink-900 dark:text-white">
                VaultFlow
              </span>
              <span class="block text-[10px] font-medium uppercase tracking-wider text-cobalt-600 dark:text-cobalt-300">
                Document Workspace
              </span>
            </div>
          </a>

          <div class="flex items-center gap-2.5">
            <button
              type="button"
              (click)="themeService.toggle()"
              [attr.aria-label]="themeService.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
              class="inline-flex h-9 w-9 items-center justify-center rounded-button border border-ink-200 bg-white text-ink-600 transition-colors hover:bg-ink-50 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus dark:border-white/15 dark:bg-[#151D35] dark:text-ink-300 dark:hover:bg-[#1C2644] dark:hover:text-white"
            >
              <lucide-icon
                [img]="themeService.theme() === 'dark' ? sunIcon : moonIcon"
                [size]="16"
                [strokeWidth]="1.75"
              />
            </button>

            <a routerLink="/login">
              <app-button variant="secondary" size="sm">
                <lucide-icon [img]="loginIcon" [size]="15" [strokeWidth]="1.75" />
                <span>Sign in</span>
              </app-button>
            </a>

            <a routerLink="/register" class="hidden sm:inline-block">
              <app-button variant="primary" size="sm">
                <lucide-icon [img]="registerIcon" [size]="15" [strokeWidth]="1.75" />
                <span>Create account</span>
              </app-button>
            </a>
          </div>
        </div>
      </header>

      <!-- Hero Section -->
      <main class="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div class="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div class="lg:col-span-7">
            <div
              class="mb-5 inline-flex items-center gap-2 rounded-full border border-cobalt-500/25 bg-cobalt-50 px-3 py-1 text-xs font-semibold text-cobalt-700 dark:bg-cobalt-500/15 dark:text-cobalt-300"
            >
              <lucide-icon [img]="shieldIcon" [size]="14" [strokeWidth]="1.75" />
              <span>Enterprise Document Governance & Private Cloud Storage</span>
            </div>

            <h1
              class="font-display text-4xl font-bold leading-[1.15] tracking-tight text-ink-900 dark:text-white sm:text-5xl"
            >
              Every team document, verified, previewable, and ready in seconds.
            </h1>

            <p class="mt-5 max-w-2xl text-base leading-relaxed text-ink-600 dark:text-ink-300">
              VaultFlow centralizes PDFs, Word documents, Excel workbooks, and images with
              magic-byte validation, inline previews, bulk organization, and a complete audit log.
            </p>

            <div class="mt-8 flex flex-wrap items-center gap-3.5">
              <a routerLink="/login">
                <app-button variant="primary">
                  <lucide-icon [img]="loginIcon" [size]="17" [strokeWidth]="1.75" />
                  <span>Sign in to your account</span>
                  <lucide-icon [img]="arrowIcon" [size]="16" [strokeWidth]="1.75" />
                </app-button>
              </a>

              <a routerLink="/register">
                <app-button variant="secondary">
                  <lucide-icon [img]="registerIcon" [size]="17" [strokeWidth]="1.75" />
                  <span>Create a new account</span>
                </app-button>
              </a>
            </div>

            <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-500 dark:text-ink-400">
              <span class="inline-flex items-center gap-1.5">
                <lucide-icon [img]="checkIcon" [size]="14" [strokeWidth]="2" class="text-success" />
                PDF, DOC/DOCX, XLS/XLSX, PNG/JPG
              </span>
              <span class="inline-flex items-center gap-1.5">
                <lucide-icon [img]="checkIcon" [size]="14" [strokeWidth]="2" class="text-success" />
                SHA-256 duplicate protection
              </span>
              <span class="inline-flex items-center gap-1.5">
                <lucide-icon [img]="checkIcon" [size]="14" [strokeWidth]="2" class="text-success" />
                Private signed delivery
              </span>
            </div>
          </div>

          <!-- Visual Workspace Card -->
          <div class="lg:col-span-5">
            <div
              class="rounded-modal border border-ink-200 bg-white p-6 shadow-popover dark:border-white/10 dark:bg-[#0F1629]"
            >
              <div class="flex items-center justify-between border-b border-ink-100 pb-4 dark:border-white/10">
                <div>
                  <p class="font-display text-sm font-bold text-ink-900 dark:text-white">
                    VaultFlow Workspace
                  </p>
                  <p class="text-xs text-ink-500 dark:text-ink-400">
                    Sign in to access shared files & analytics
                  </p>
                </div>
                <span class="rounded-full bg-success-bg px-2.5 py-0.5 text-[11px] font-semibold text-success">
                  Protected
                </span>
              </div>

              <div class="mt-5 space-y-3">
                @for (item of previewHighlights; track item.title) {
                  <div
                    class="flex items-start gap-3 rounded-card border border-ink-100 bg-ink-50/70 p-3.5 dark:border-white/10 dark:bg-[#0B1020]"
                  >
                    <span
                      class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cobalt-50 text-cobalt-600 dark:bg-cobalt-500/15 dark:text-cobalt-300"
                    >
                      <lucide-icon [img]="item.icon" [size]="17" [strokeWidth]="1.75" />
                    </span>
                    <div class="min-w-0">
                      <p class="text-sm font-semibold text-ink-900 dark:text-white">
                        {{ item.title }}
                      </p>
                      <p class="mt-0.5 text-xs text-ink-500 dark:text-ink-400">
                        {{ item.desc }}
                      </p>
                    </div>
                  </div>
                }
              </div>

              <div class="mt-5 border-t border-ink-100 pt-4 dark:border-white/10">
                <a routerLink="/login" class="block">
                  <app-button variant="primary" [fullWidth]="true">
                    <lucide-icon [img]="loginIcon" [size]="16" [strokeWidth]="1.75" />
                    <span>Continue to Login</span>
                  </app-button>
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Feature grid -->
        <section class="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Platform capabilities">
          @for (card of capabilityCards; track card.title) {
            <div
              class="rounded-card border border-ink-200 bg-white p-5 shadow-card dark:border-white/10 dark:bg-[#0F1629]"
            >
              <div
                class="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-cobalt-50 text-cobalt-600 dark:bg-cobalt-500/15 dark:text-cobalt-300"
              >
                <lucide-icon [img]="card.icon" [size]="20" [strokeWidth]="1.75" />
              </div>
              <h2 class="font-display text-sm font-semibold text-ink-900 dark:text-white">
                {{ card.title }}
              </h2>
              <p class="mt-1.5 text-xs leading-relaxed text-ink-500 dark:text-ink-400">
                {{ card.description }}
              </p>
            </div>
          }
        </section>
      </main>
    </div>
  `,
})
export class LandingComponent {
  protected readonly themeService = inject(ThemeService);

  protected readonly logoIcon = FileText;
  protected readonly loginIcon = LogIn;
  protected readonly registerIcon = UserPlus;
  protected readonly arrowIcon = ArrowRight;
  protected readonly shieldIcon = ShieldCheck;
  protected readonly checkIcon = CheckCircle2;
  protected readonly sunIcon = Sun;
  protected readonly moonIcon = Moon;

  protected readonly previewHighlights = [
    {
      icon: FileSpreadsheet,
      title: 'All-format inline previews',
      desc: 'Inspect PDFs, images, Word (.doc/.docx), and multi-sheet Excel (.xls/.xlsx) files.',
    },
    {
      icon: FolderTree,
      title: 'Categories & bulk organization',
      desc: 'Filter instantly, bulk move categories, or bulk clean up outdated documents.',
    },
    {
      icon: Activity,
      title: 'Full audit trail',
      desc: 'Track every upload, download, metadata edit, and deletion across the team.',
    },
  ];

  protected readonly capabilityCards = [
    {
      icon: FileCheck2,
      title: 'Magic-byte validation',
      description: 'Verifies true file signatures on upload to block disguised or corrupted files.',
    },
    {
      icon: Lock,
      title: 'Private cloud storage',
      description: 'Authenticated Cloudinary assets delivered exclusively via signed server streams.',
    },
    {
      icon: FolderTree,
      title: 'Smart search & sorting',
      description: 'URL-synced debounced search across names, descriptions, and original filenames.',
    },
    {
      icon: Activity,
      title: 'Role-based security',
      description: 'HttpOnly cookie sessions with owner/admin deletion rules and account controls.',
    },
  ];
}
