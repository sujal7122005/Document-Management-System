import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FileCheck2, FolderTree, Lock, FileText, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen flex-col bg-white min-[900px]:flex-row">
      <section
        class="relative hidden flex-col justify-between overflow-hidden px-10 py-12 text-white min-[900px]:flex min-[900px]:w-[45%]"
        style="background: linear-gradient(135deg, #0B1020 0%, #14215A 100%);"
        aria-label="Spreadme DMS overview"
      >
        <div
          class="pointer-events-none absolute inset-0 opacity-20"
          style="background-image: linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px); background-size: 32px 32px;"
          aria-hidden="true"
        ></div>

        <div class="relative z-10 flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-cobalt-600 text-white shadow-card">
            <lucide-icon [img]="logoIcon" [size]="20" [strokeWidth]="1.75" />
          </div>
          <div>
            <p class="font-display text-lg font-bold tracking-tight">Spreadme DMS</p>
            <p class="text-xs text-cobalt-300">Enterprise Document Hub</p>
          </div>
        </div>

        <div class="relative z-10 my-auto max-w-md space-y-6">
          <h1 class="font-display text-3xl font-bold leading-tight tracking-tight text-white">
            Organize, verify, and access every team document in one secure workspace.
          </h1>
          <p class="text-sm leading-relaxed text-ink-300">
            Centralized document storage with strict file validation, instant category filtering,
            and private cloud delivery.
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
          Spreadme Document Management System
        </p>
      </section>

      <section class="flex flex-1 flex-col justify-center px-6 py-10 sm:px-12">
        <div class="mx-auto w-full max-w-md">
          <div class="mb-8 flex items-center gap-2.5 min-[900px]:hidden">
            <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-cobalt-600 text-white">
              <lucide-icon [img]="logoIcon" [size]="18" [strokeWidth]="1.75" />
            </span>
            <span class="font-display text-lg font-bold text-ink-900">Spreadme DMS</span>
          </div>

          <router-outlet />
        </div>
      </section>
    </div>
  `,
})
export class AuthLayoutComponent {
  protected readonly logoIcon = FileText;

  protected readonly features = [
    {
      icon: FileCheck2,
      title: 'Magic-byte file verification',
      description: 'Validates PDFs, Office files, and images before private cloud storage.',
    },
    {
      icon: FolderTree,
      title: 'Structured categories & instant search',
      description: 'Filter, sort, and preview team documents with shareable URLs.',
    },
    {
      icon: Lock,
      title: 'Private authenticated delivery',
      description: 'Signed server-streamed downloads with strict ownership access control.',
    },
  ];
}
