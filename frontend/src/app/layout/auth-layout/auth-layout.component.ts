import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
  FileCheck2,
  FileText,
  FolderTree,
  Lock,
  LucideAngularModule,
  Moon,
  Sun,
} from 'lucide-angular';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen flex-col bg-white transition-colors duration-150 dark:bg-[#070B16] min-[900px]:flex-row">
      <section
        class="relative hidden flex-col justify-between overflow-hidden px-10 py-12 text-white min-[900px]:flex min-[900px]:w-[45%]"
        style="background: linear-gradient(135deg, #0B1020 0%, #14215A 100%);"
        aria-label="VaultFlow overview"
      >
        <div
          class="pointer-events-none absolute inset-0 opacity-20"
          style="background-image: linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px); background-size: 32px 32px;"
          aria-hidden="true"
        ></div>

        <div class="relative z-10 flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cobalt-500 to-cobalt-700 text-white shadow-card">
            <lucide-icon [img]="logoIcon" [size]="20" [strokeWidth]="1.75" />
          </div>
          <div>
            <p class="font-display text-lg font-bold tracking-tight">VaultFlow</p>
            <p class="text-xs text-cobalt-300">Intelligent Document Workspace</p>
          </div>
        </div>

        <div class="relative z-10 my-auto max-w-md space-y-6">
          <h1 class="font-display text-3xl font-bold leading-tight tracking-tight text-white">
            Organize, verify, and govern every team document in one modern vault.
          </h1>
          <p class="text-sm leading-relaxed text-ink-300">
            Centralized cloud document storage with magic-byte validation, bulk operations,
            audit activity logs, and private signed delivery.
          </p>

          <ul class="space-y-4 pt-2">
            @for (feature of features; track feature.title) {
              <li class="flex items-start gap-3">
                <span
                  class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-cobalt-300"
                >
                  <lucide-icon [img]="feature.icon" [size]="16" [strokeWidth]="1.75" />
                </span>
                <div>
                  <p class="text-sm font-semibold text-white">{{ feature.title }}</p>
                  <p class="text-xs text-ink-300">{{ feature.description }}</p>
                </div>
              </li>
            }
          </ul>
        </div>

        <p class="relative z-10 text-xs text-ink-400">
          VaultFlow Document Management System
        </p>
      </section>

      <section class="relative flex flex-1 flex-col justify-center px-6 py-10 sm:px-12">
        <button
          type="button"
          (click)="themeService.toggle()"
          [attr.aria-label]="themeService.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          class="absolute right-6 top-6 inline-flex h-9 w-9 items-center justify-center rounded-button border border-ink-200 bg-white text-ink-600 transition-colors hover:bg-ink-50 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus dark:border-white/15 dark:bg-[#0F1629] dark:text-ink-300 dark:hover:bg-[#151D35] dark:hover:text-white"
        >
          <lucide-icon
            [img]="themeService.theme() === 'dark' ? sunIcon : moonIcon"
            [size]="16"
            [strokeWidth]="1.75"
          />
        </button>

        <div class="mx-auto w-full max-w-md">
          <div class="mb-8 flex items-center gap-2.5 min-[900px]:hidden">
            <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-cobalt-600 text-white">
              <lucide-icon [img]="logoIcon" [size]="18" [strokeWidth]="1.75" />
            </span>
            <span class="font-display text-lg font-bold text-ink-900 dark:text-white">VaultFlow</span>
          </div>

          <router-outlet />
        </div>
      </section>
    </div>
  `,
})
export class AuthLayoutComponent {
  protected readonly themeService = inject(ThemeService);
  protected readonly logoIcon = FileText;
  protected readonly sunIcon = Sun;
  protected readonly moonIcon = Moon;

  protected readonly features = [
    {
      icon: FileCheck2,
      title: 'Magic-byte file verification',
      description: 'Validates PDFs, Office files, and images before private cloud storage.',
    },
    {
      icon: FolderTree,
      title: 'Bulk actions & instant filtering',
      description: 'Search, filter, bulk move, and preview team documents effortlessly.',
    },
    {
      icon: Lock,
      title: 'Private delivery & audit log',
      description: 'Signed server-streamed downloads with complete workspace activity history.',
    },
  ];
}
