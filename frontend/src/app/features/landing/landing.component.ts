import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  FolderTree,
  Layers,
  Lock,
  LogIn,
  LucideAngularModule,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  Upload,
  UserCheck,
  UserPlus,
} from 'lucide-angular';
import { ThemeService } from '../../core/services/theme.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo/brand-logo.component';
import { ButtonComponent } from '../../shared/components/button/button.component';

type ShowcaseTab = 'vault' | 'preview' | 'audit';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, BrandLogoComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-ink-50 text-ink-900 transition-colors duration-150 dark:bg-[#070B16] dark:text-ink-100">
      <!-- Top Sticky Navbar -->
      <header
        class="sticky top-0 z-30 border-b border-ink-200/80 bg-white/85 backdrop-blur-md dark:border-white/10 dark:bg-[#0B1020]/85"
      >
        <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <a
            routerLink="/"
            class="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:shadow-focus"
          >
            <app-brand-logo [size]="36" [showWordmark]="true" subtitle="Document Workspace" />
          </a>

          <nav class="hidden items-center gap-7 md:flex" aria-label="Landing sections">
            <a
              href="#features"
              class="text-sm font-medium text-ink-600 transition-colors hover:text-ink-900 dark:text-ink-300 dark:hover:text-white"
            >
              Features
            </a>
            <a
              href="#workflow"
              class="text-sm font-medium text-ink-600 transition-colors hover:text-ink-900 dark:text-ink-300 dark:hover:text-white"
            >
              How it works
            </a>
            <a
              href="#security"
              class="text-sm font-medium text-ink-600 transition-colors hover:text-ink-900 dark:text-ink-300 dark:hover:text-white"
            >
              Security
            </a>
          </nav>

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
      <section class="relative overflow-hidden border-b border-ink-200/70 dark:border-white/10">
        <!-- Subtle ambient glow & architectural grid -->
        <div
          class="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-[420px] max-w-5xl rounded-full bg-cobalt-500/10 blur-3xl dark:bg-cobalt-500/15"
          aria-hidden="true"
        ></div>
        <div
          class="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.14]"
          style="background-image: linear-gradient(to right, rgba(59,100,232,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(59,100,232,0.06) 1px, transparent 1px); background-size: 40px 40px;"
          aria-hidden="true"
        ></div>

        <div class="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:pb-20 lg:pt-16">
          <div class="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <!-- Hero Copy -->
            <div class="lg:col-span-6">
              <div
                class="mb-5 inline-flex items-center gap-2 rounded-full border border-cobalt-500/25 bg-white/90 px-3.5 py-1 text-xs font-semibold text-cobalt-700 shadow-card dark:border-cobalt-400/25 dark:bg-[#0F1629] dark:text-cobalt-300"
              >
                <lucide-icon [img]="shieldIcon" [size]="14" [strokeWidth]="1.75" />
                <span>Verified Team Document Governance</span>
              </div>

              <h1
                class="font-display text-4xl font-bold leading-[1.1] tracking-tight text-ink-900 dark:text-white sm:text-5xl"
              >
                Every team document, verified, previewable, and governed.
              </h1>

              <p class="mt-5 max-w-xl text-base leading-relaxed text-ink-600 dark:text-ink-300">
                VaultFlow centralizes PDFs, Word documents, Excel workbooks, and images in one
                private cloud workspace — with binary magic-byte inspection, instant inline previews,
                and an immutable team audit trail.
              </p>

              <div class="mt-8 flex flex-wrap items-center gap-3.5">
                <a routerLink="/login">
                  <app-button variant="primary">
                    <lucide-icon [img]="loginIcon" [size]="17" [strokeWidth]="1.75" />
                    <span>Sign in to Workspace</span>
                    <lucide-icon [img]="arrowIcon" [size]="16" [strokeWidth]="1.75" />
                  </app-button>
                </a>

                <a routerLink="/register">
                  <app-button variant="secondary">
                    <lucide-icon [img]="registerIcon" [size]="17" [strokeWidth]="1.75" />
                    <span>Create free account</span>
                  </app-button>
                </a>
              </div>

              <div
                class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-ink-600 dark:text-ink-300"
              >
                <span class="inline-flex items-center gap-1.5">
                  <lucide-icon [img]="checkIcon" [size]="15" [strokeWidth]="2" class="text-success" />
                  PDF, DOCX, XLSX & Images
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <lucide-icon [img]="checkIcon" [size]="15" [strokeWidth]="2" class="text-success" />
                  SHA-256 duplicate guard
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <lucide-icon [img]="checkIcon" [size]="15" [strokeWidth]="2" class="text-success" />
                  Signed private delivery
                </span>
              </div>
            </div>

            <!-- Interactive Workspace Preview Showcase -->
            <div class="lg:col-span-6">
              <div
                class="overflow-hidden rounded-modal border border-ink-200/90 bg-white shadow-popover dark:border-white/15 dark:bg-[#0F1629]"
              >
                <!-- Window Chrome Bar -->
                <div
                  class="flex items-center justify-between border-b border-ink-100 bg-ink-50/80 px-4 py-3 dark:border-white/10 dark:bg-[#0B1020]"
                >
                  <div class="flex items-center gap-2">
                    <span class="h-2.5 w-2.5 rounded-full bg-danger/70"></span>
                    <span class="h-2.5 w-2.5 rounded-full bg-saffron-500/80"></span>
                    <span class="h-2.5 w-2.5 rounded-full bg-success/80"></span>
                  </div>

                  <div
                    class="flex items-center gap-1.5 rounded-md border border-ink-200/80 bg-white px-2.5 py-0.5 text-[11px] font-medium text-ink-500 dark:border-white/10 dark:bg-[#151D35] dark:text-ink-300"
                  >
                    <lucide-icon [img]="lockIcon" [size]="11" [strokeWidth]="2" class="text-success" />
                    <span>vaultflow.app/documents</span>
                  </div>

                  <span
                    class="rounded-full bg-success-bg px-2 py-0.5 text-[10px] font-semibold text-success dark:bg-success/20 dark:text-emerald-300"
                  >
                    Verified
                  </span>
                </div>

                <!-- Mini App Toolbar & Interactive Tabs -->
                <div
                  class="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-4 py-3 dark:border-white/10"
                >
                  <app-brand-logo [size]="26" [showWordmark]="false" />

                  <div
                    class="inline-flex rounded-lg border border-ink-200/80 bg-ink-50 p-0.5 dark:border-white/10 dark:bg-[#0B1020]"
                    role="tablist"
                    aria-label="Workspace preview modes"
                  >
                    @for (tab of showcaseTabs; track tab.id) {
                      <button
                        type="button"
                        role="tab"
                        [attr.aria-selected]="activeTab() === tab.id"
                        (click)="activeTab.set(tab.id)"
                        class="rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:shadow-focus"
                        [class]="
                          activeTab() === tab.id
                            ? 'bg-white text-ink-900 shadow-card dark:bg-[#1A2442] dark:text-white'
                            : 'text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white'
                        "
                      >
                        {{ tab.label }}
                      </button>
                    }
                  </div>
                </div>

                <!-- Showcase Body -->
                <div class="p-4 sm:p-5">
                  @if (activeTab() === 'vault') {
                    <div class="mb-3.5 grid grid-cols-3 gap-2.5">
                      <div
                        class="rounded-lg border border-ink-100 bg-ink-50/70 px-3 py-2 dark:border-white/10 dark:bg-[#0B1020]"
                      >
                        <p class="text-[10px] font-medium uppercase tracking-wider text-ink-400">
                          Scope
                        </p>
                        <p class="mt-0.5 text-xs font-semibold text-ink-900 dark:text-white">
                          All & My Files
                        </p>
                      </div>
                      <div
                        class="rounded-lg border border-ink-100 bg-ink-50/70 px-3 py-2 dark:border-white/10 dark:bg-[#0B1020]"
                      >
                        <p class="text-[10px] font-medium uppercase tracking-wider text-ink-400">
                          Integrity
                        </p>
                        <p class="mt-0.5 text-xs font-semibold text-success dark:text-emerald-300">
                          Magic-Byte OK
                        </p>
                      </div>
                      <div
                        class="rounded-lg border border-ink-100 bg-ink-50/70 px-3 py-2 dark:border-white/10 dark:bg-[#0B1020]"
                      >
                        <p class="text-[10px] font-medium uppercase tracking-wider text-ink-400">
                          Max File
                        </p>
                        <p class="mt-0.5 text-xs font-semibold tabular-nums text-ink-900 dark:text-white">
                          25 MB Verified
                        </p>
                      </div>
                    </div>

                    <div class="space-y-2">
                      @for (doc of sampleDocuments; track doc.name) {
                        <div
                          class="flex items-center justify-between gap-3 rounded-card border border-ink-100 bg-white px-3 py-2.5 transition-colors hover:border-cobalt-300/60 dark:border-white/10 dark:bg-[#131C33] dark:hover:border-cobalt-400/40"
                        >
                          <div class="flex min-w-0 items-center gap-2.5">
                            <span
                              class="inline-flex h-8 w-10 shrink-0 items-center justify-center rounded-md text-[10px] font-bold tracking-wide"
                              [class]="doc.badgeClass"
                            >
                              {{ doc.ext }}
                            </span>
                            <div class="min-w-0">
                              <p class="truncate text-xs font-semibold text-ink-900 dark:text-white">
                                {{ doc.name }}
                              </p>
                              <p class="text-[11px] text-ink-500 dark:text-ink-400">
                                {{ doc.category }} · {{ doc.size }}
                              </p>
                            </div>
                          </div>
                          <span
                            class="shrink-0 rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-medium text-ink-600 dark:bg-white/10 dark:text-ink-300"
                          >
                            {{ doc.scope }}
                          </span>
                        </div>
                      }
                    </div>
                  } @else if (activeTab() === 'preview') {
                    <div
                      class="rounded-card border border-ink-200/80 bg-ink-50/80 p-3.5 dark:border-white/10 dark:bg-[#0B1020]"
                    >
                      <div class="mb-3 flex items-center justify-between gap-2">
                        <div>
                          <p class="text-xs font-semibold text-ink-900 dark:text-white">
                            Q4_Financial_Model.xlsx
                          </p>
                          <p class="text-[11px] text-ink-500 dark:text-ink-400">
                            Multi-sheet inline spreadsheet preview
                          </p>
                        </div>
                        <div class="flex items-center gap-1">
                          <span
                            class="rounded bg-cobalt-600 px-2 py-0.5 text-[10px] font-semibold text-white"
                          >
                            Summary
                          </span>
                          <span
                            class="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-ink-600 dark:bg-[#151D35] dark:text-ink-300"
                          >
                            Forecast
                          </span>
                        </div>
                      </div>

                      <div
                        class="overflow-hidden rounded-lg border border-ink-200 bg-white dark:border-white/10 dark:bg-[#131C33]"
                      >
                        <div
                          class="grid grid-cols-3 border-b border-ink-100 bg-ink-50 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-500 dark:border-white/10 dark:bg-[#17203B] dark:text-ink-300"
                        >
                          <span>Department</span>
                          <span class="text-right">Budget</span>
                          <span class="text-right">Status</span>
                        </div>
                        @for (row of sampleSheetRows; track row.dept) {
                          <div
                            class="grid grid-cols-3 border-b border-ink-100/70 px-3 py-2 text-xs last:border-b-0 dark:border-white/5"
                          >
                            <span class="font-medium text-ink-800 dark:text-ink-100">{{ row.dept }}</span>
                            <span class="text-right tabular-nums text-ink-600 dark:text-ink-300">
                              {{ row.budget }}
                            </span>
                            <span class="text-right font-medium text-success dark:text-emerald-300">
                              {{ row.status }}
                            </span>
                          </div>
                        }
                      </div>
                    </div>
                  } @else {
                    <div class="space-y-2.5">
                      @for (event of sampleAuditEvents; track event.title) {
                        <div
                          class="flex items-start justify-between gap-3 rounded-card border border-ink-100 bg-ink-50/60 px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0B1020]"
                        >
                          <div class="flex items-start gap-2.5">
                            <span
                              class="mt-1 h-2 w-2 shrink-0 rounded-full bg-cobalt-500"
                              aria-hidden="true"
                            ></span>
                            <div>
                              <p class="text-xs font-semibold text-ink-900 dark:text-white">
                                {{ event.title }}
                              </p>
                              <p class="text-[11px] text-ink-500 dark:text-ink-400">
                                {{ event.actor }} · {{ event.target }}
                              </p>
                            </div>
                          </div>
                          <span class="shrink-0 text-[10px] font-medium text-ink-400">
                            {{ event.time }}
                          </span>
                        </div>
                      }
                    </div>
                  }

                  <div
                    class="mt-4 flex items-center justify-between border-t border-ink-100 pt-3.5 dark:border-white/10"
                  >
                    <p class="text-xs text-ink-500 dark:text-ink-400">
                      Sign in to upload, preview, and organize live files.
                    </p>
                    <a
                      routerLink="/login"
                      class="inline-flex items-center gap-1 text-xs font-semibold text-cobalt-600 transition-colors hover:text-cobalt-700 dark:text-cobalt-300 dark:hover:text-white"
                    >
                      <span>Open Workspace</span>
                      <lucide-icon [img]="arrowIcon" [size]="13" [strokeWidth]="2" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Supported Formats & Guarantees Bar -->
          <div
            class="mt-12 grid grid-cols-2 gap-3 rounded-card border border-ink-200/80 bg-white/90 p-4 shadow-card backdrop-blur-sm dark:border-white/10 dark:bg-[#0F1629]/90 sm:grid-cols-4 sm:gap-4 sm:px-6"
          >
            @for (stat of formatSpecs; track stat.label) {
              <div class="flex flex-col">
                <span class="font-display text-sm font-bold text-ink-900 dark:text-white">
                  {{ stat.value }}
                </span>
                <span class="mt-0.5 text-xs text-ink-500 dark:text-ink-400">
                  {{ stat.label }}
                </span>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Features Bento Grid -->
      <section id="features" class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div class="max-w-2xl">
          <p class="text-xs font-semibold uppercase tracking-wider text-cobalt-600 dark:text-cobalt-300">
            Platform Capabilities
          </p>
          <h2
            class="mt-2 font-display text-3xl font-bold tracking-tight text-ink-900 dark:text-white sm:text-4xl"
          >
            Designed for clarity across every team document.
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
            Every layer of VaultFlow — from binary upload inspection to inline document rendering —
            is built to keep team files fast to find, safe to open, and easy to govern.
          </p>
        </div>

        <div class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (card of capabilityCards; track card.title) {
            <article
              class="group rounded-card border border-ink-200 bg-white p-6 shadow-card transition-all duration-150 hover:border-cobalt-400/60 hover:shadow-popover dark:border-white/10 dark:bg-[#0F1629] dark:hover:border-cobalt-400/40"
            >
              <div
                class="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-cobalt-50 text-cobalt-600 transition-colors group-hover:bg-cobalt-600 group-hover:text-white dark:bg-cobalt-500/15 dark:text-cobalt-300 dark:group-hover:bg-cobalt-500 dark:group-hover:text-white"
              >
                <lucide-icon [img]="card.icon" [size]="20" [strokeWidth]="1.75" />
              </div>
              <h3 class="font-display text-base font-semibold text-ink-900 dark:text-white">
                {{ card.title }}
              </h3>
              <p class="mt-2 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
                {{ card.description }}
              </p>
            </article>
          }
        </div>
      </section>

      <!-- Workflow Section -->
      <section
        id="workflow"
        class="border-y border-ink-200/80 bg-white py-16 dark:border-white/10 dark:bg-[#0B1020] lg:py-20"
      >
        <div class="mx-auto max-w-6xl px-4 sm:px-6">
          <div class="max-w-2xl">
            <p class="text-xs font-semibold uppercase tracking-wider text-cobalt-600 dark:text-cobalt-300">
              How It Works
            </p>
            <h2
              class="mt-2 font-display text-3xl font-bold tracking-tight text-ink-900 dark:text-white"
            >
              From upload to governed team knowledge in three steps.
            </h2>
          </div>

          <div class="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            @for (step of workflowSteps; track step.num) {
              <div
                class="relative rounded-card border border-ink-200 bg-ink-50/70 p-6 dark:border-white/10 dark:bg-[#0F1629]"
              >
                <div class="mb-4 flex items-center justify-between">
                  <span
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cobalt-600 font-display text-xs font-bold text-white"
                  >
                    {{ step.num }}
                  </span>
                  <lucide-icon
                    [img]="step.icon"
                    [size]="18"
                    [strokeWidth]="1.75"
                    class="text-cobalt-500 dark:text-cobalt-300"
                  />
                </div>
                <h3 class="font-display text-base font-semibold text-ink-900 dark:text-white">
                  {{ step.title }}
                </h3>
                <p class="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
                  {{ step.description }}
                </p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Security Showcase Band -->
      <section id="security" class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div
          class="relative overflow-hidden rounded-modal p-8 text-white shadow-popover sm:p-10 lg:p-12"
          style="background: linear-gradient(135deg, #0B1020 0%, #14215A 100%);"
        >
          <div
            class="pointer-events-none absolute inset-0 opacity-20"
            style="background-image: linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px); background-size: 32px 32px;"
            aria-hidden="true"
          ></div>

          <div class="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div class="lg:col-span-5">
              <div
                class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-cobalt-300"
              >
                <lucide-icon [img]="lockIcon" [size]="13" [strokeWidth]="1.75" />
                <span>Security & Governance</span>
              </div>
              <h2 class="mt-4 font-display text-3xl font-bold tracking-tight text-white">
                Built to verify every byte and protect every download.
              </h2>
              <p class="mt-3 text-sm leading-relaxed text-ink-300">
                VaultFlow enforces strict server-side verification, session hygiene, and private
                cloud delivery so documents never sit on open public URLs.
              </p>
              <div class="mt-6">
                <a routerLink="/register">
                  <app-button variant="primary">
                    <span>Get started with VaultFlow</span>
                    <lucide-icon [img]="arrowIcon" [size]="16" [strokeWidth]="1.75" />
                  </app-button>
                </a>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              @for (item of securityHighlights; track item.title) {
                <div class="rounded-card border border-white/15 bg-white/5 p-5 backdrop-blur-sm">
                  <div
                    class="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-cobalt-500/25 text-cobalt-300"
                  >
                    <lucide-icon [img]="item.icon" [size]="18" [strokeWidth]="1.75" />
                  </div>
                  <h3 class="font-display text-sm font-semibold text-white">{{ item.title }}</h3>
                  <p class="mt-1.5 text-xs leading-relaxed text-ink-300">{{ item.description }}</p>
                </div>
              }
            </div>
          </div>
        </div>
      </section>

      <!-- Closing CTA + Footer -->
      <footer class="border-t border-ink-200/80 bg-white dark:border-white/10 dark:bg-[#0B1020]">
        <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div
            class="flex flex-col items-start justify-between gap-6 rounded-card border border-ink-200 bg-ink-50/80 p-6 dark:border-white/10 dark:bg-[#0F1629] sm:flex-row sm:items-center sm:p-8"
          >
            <div>
              <h2 class="font-display text-xl font-bold text-ink-900 dark:text-white sm:text-2xl">
                Ready to centralize your team's documents?
              </h2>
              <p class="mt-1 text-sm text-ink-600 dark:text-ink-300">
                Sign in to your workspace or register a new team account in seconds.
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <a routerLink="/login">
                <app-button variant="secondary">Sign in</app-button>
              </a>
              <a routerLink="/register">
                <app-button variant="primary">Create account</app-button>
              </a>
            </div>
          </div>

          <div
            class="mt-10 flex flex-col items-start justify-between gap-6 border-t border-ink-100 pt-8 dark:border-white/10 sm:flex-row sm:items-center"
          >
            <a
              routerLink="/"
              class="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:shadow-focus"
            >
              <app-brand-logo
                [size]="32"
                [showWordmark]="true"
                subtitle="Document Management System"
              />
            </a>

            <div class="flex flex-wrap items-center gap-6 text-xs font-medium text-ink-500 dark:text-ink-400">
              <a href="#features" class="transition-colors hover:text-ink-900 dark:hover:text-white">
                Features
              </a>
              <a href="#workflow" class="transition-colors hover:text-ink-900 dark:hover:text-white">
                How it works
              </a>
              <a href="#security" class="transition-colors hover:text-ink-900 dark:hover:text-white">
                Security
              </a>
              <a routerLink="/login" class="transition-colors hover:text-ink-900 dark:hover:text-white">
                Sign in
              </a>
              <a routerLink="/register" class="transition-colors hover:text-ink-900 dark:hover:text-white">
                Create account
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  `,
})
export class LandingComponent {
  protected readonly themeService = inject(ThemeService);
  protected readonly activeTab = signal<ShowcaseTab>('vault');

  protected readonly loginIcon = LogIn;
  protected readonly registerIcon = UserPlus;
  protected readonly arrowIcon = ArrowRight;
  protected readonly shieldIcon = ShieldCheck;
  protected readonly checkIcon = CheckCircle2;
  protected readonly lockIcon = Lock;
  protected readonly sunIcon = Sun;
  protected readonly moonIcon = Moon;

  protected readonly showcaseTabs: { id: ShowcaseTab; label: string }[] = [
    { id: 'vault', label: 'Document Vault' },
    { id: 'preview', label: 'Excel & Word Preview' },
    { id: 'audit', label: 'Audit Log' },
  ];

  protected readonly sampleDocuments = [
    {
      ext: 'XLSX',
      name: 'Q4_Financial_Model.xlsx',
      category: 'Finance',
      size: '1.8 MB',
      scope: 'My Upload',
      badgeClass: 'bg-success-bg text-success dark:bg-success/20 dark:text-emerald-300',
    },
    {
      ext: 'DOCX',
      name: 'Enterprise_MSA_2026.docx',
      category: 'Legal',
      size: '640 KB',
      scope: 'Team Shared',
      badgeClass: 'bg-cobalt-50 text-cobalt-700 dark:bg-cobalt-500/20 dark:text-cobalt-300',
    },
    {
      ext: 'PDF',
      name: 'SOC2_Architecture_Spec.pdf',
      category: 'Engineering',
      size: '4.2 MB',
      scope: 'Team Shared',
      badgeClass: 'bg-danger-bg text-danger dark:bg-danger/20 dark:text-red-300',
    },
    {
      ext: 'PNG',
      name: 'Workspace_Diagram_v3.png',
      category: 'Product',
      size: '920 KB',
      scope: 'My Upload',
      badgeClass: 'bg-saffron-100 text-saffron-700 dark:bg-saffron-500/20 dark:text-amber-300',
    },
  ];

  protected readonly sampleSheetRows = [
    { dept: 'Cloud Infrastructure', budget: '$42,500', status: 'Approved' },
    { dept: 'Security & Compliance', budget: '$28,000', status: 'Verified' },
    { dept: 'Team Operations', budget: '$19,400', status: 'Reviewed' },
  ];

  protected readonly sampleAuditEvents = [
    {
      title: 'Document Uploaded & SHA-256 Verified',
      actor: 'Ananya Verma',
      target: 'Q4_Financial_Model.xlsx',
      time: '2m ago',
    },
    {
      title: 'Category Updated to Legal',
      actor: 'Rohan Mehta',
      target: 'Enterprise_MSA_2026.docx',
      time: '18m ago',
    },
    {
      title: 'Signed Private Download',
      actor: 'Priya Nair',
      target: 'SOC2_Architecture_Spec.pdf',
      time: '1h ago',
    },
  ];

  protected readonly formatSpecs = [
    { value: 'PDF, DOCX & XLSX', label: 'Inline document & spreadsheet previews' },
    { value: 'Magic-Byte Check', label: 'Real binary signature validation' },
    { value: 'SHA-256 Guard', label: 'Detects duplicate uploads automatically' },
    { value: 'Signed Streaming', label: 'Authenticated private file delivery' },
  ];

  protected readonly capabilityCards = [
    {
      icon: Eye,
      title: 'All-format inline previews',
      description:
        'Inspect PDFs, formatted Word (.doc/.docx) documents, multi-sheet Excel (.xls/.xlsx) workbooks, and high-res images directly in the browser.',
    },
    {
      icon: UserCheck,
      title: 'All Team & My Documents tabs',
      description:
        'Browse every shared team document or switch to My Documents in one click to isolate only the files you uploaded.',
    },
    {
      icon: FileCheck2,
      title: 'Magic-byte & hash integrity',
      description:
        'Verifies true binary file signatures on upload to block disguised files and guards against duplicate SHA-256 uploads.',
    },
    {
      icon: Search,
      title: 'URL-synced search & sorting',
      description:
        'Debounced search across names, descriptions, and filenames alongside category filters, date ranges, and shareable filter URLs.',
    },
    {
      icon: FolderKanban,
      title: 'Categories & bulk actions',
      description:
        'Organize documents into custom color-coded categories and bulk move or bulk delete selected records effortlessly.',
    },
    {
      icon: Activity,
      title: 'Complete activity audit log',
      description:
        'Track uploads, metadata edits, category changes, downloads, and deletions with actor attribution and timestamps.',
    },
  ];

  protected readonly workflowSteps = [
    {
      num: '01',
      icon: Upload,
      title: 'Upload & verify signatures',
      description:
        'Drag and drop PDFs, Office files, or images up to 25 MB. VaultFlow validates file headers and hashes before storing securely.',
    },
    {
      num: '02',
      icon: Layers,
      title: 'Categorize & preview inline',
      description:
        'Assign team categories, toggle between All Documents and My Documents, and inspect spreadsheets or Word documents right away.',
    },
    {
      num: '03',
      icon: FolderTree,
      title: 'Govern & audit access',
      description:
        'Deliver downloads through authenticated signed streams while maintaining an auditable timeline across your workspace.',
    },
  ];

  protected readonly securityHighlights = [
    {
      icon: Lock,
      title: 'HttpOnly Cookie Sessions',
      description: 'JWT sessions stay protected inside httpOnly cookies instead of browser storage.',
    },
    {
      icon: ShieldCheck,
      title: 'CSRF & Rate Protection',
      description: 'Custom-header CSRF guards, strict CORS allowlists, and API rate limiting.',
    },
    {
      icon: FileSpreadsheet,
      title: 'Private Cloud Delivery',
      description: 'Cloudinary authenticated assets delivered exclusively via signed server streams.',
    },
    {
      icon: FileText,
      title: 'Role-Aware Governance',
      description: 'Owner and admin permission rules protect deletions, categories, and audit history.',
    },
  ];
}
