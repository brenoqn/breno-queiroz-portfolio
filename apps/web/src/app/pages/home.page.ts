import { DOCUMENT } from "@angular/common";
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import {
  capabilityContexts,
  capabilityGroups,
  contactChannels,
  engineeringNotes,
  experience,
  homeHref,
  homePageSeo,
  LINKEDIN_ACTIVITY_URL,
  projectHref,
  projects,
  resumeHref,
  accessibilityHref,
  v2Copy,
  whatsappHref,
  type Locale,
} from "../../../../../shared/content";
import { ProjectVisualComponent } from "../components/project-visual.component";
import { RotatingRoleComponent } from "../components/rotating-role.component";
import { SiteHeaderComponent } from "../components/site-header.component";
import { DecodeTextDirective } from "../directives/decode-text.directive";
import { RevealOnScrollDirective } from "../directives/reveal-on-scroll.directive";
import { TiltDirective } from "../directives/tilt.directive";
import { SeoService } from "../services/seo.service";

@Component({
  selector: "app-home-page",
  imports: [
    DecodeTextDirective,
    ProjectVisualComponent,
    RevealOnScrollDirective,
    RotatingRoleComponent,
    RouterLink,
    SiteHeaderComponent,
    TiltDirective,
  ],
  templateUrl: "./home.page.html",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  private readonly document = inject(DOCUMENT);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  readonly locale: Locale =
    this.route.snapshot.data["locale"] === "en" ? "en" : "pt";
  readonly projects = projects;
  readonly experience = experience.filter((item) => item.published);
  readonly capabilityGroups = capabilityGroups;
  readonly capabilityContexts = capabilityContexts;
  /** Experience entries whose details are expanded; the most recent starts open. */
  readonly openExperience = signal<ReadonlySet<string>>(new Set(["01"]));
  readonly t = v2Copy[this.locale];
  readonly heroWords = this.t.hero.title.split(" ");
  readonly email = contactChannels.email;
  readonly linkedinUrl = contactChannels.linkedinUrl;
  readonly githubUrl = contactChannels.githubUrl;
  readonly whatsapp = contactChannels.whatsapp;
  readonly whatsappUrl = this.whatsapp
    ? whatsappHref(this.whatsapp, this.t.contact.whatsappMessage)
    : null;
  readonly resumePath = resumeHref(this.locale);
  readonly accessibilityPath = accessibilityHref(this.locale);
  readonly notes = engineeringNotes;
  readonly linkedinActivityUrl = LINKEDIN_ACTIVITY_URL;
  readonly activeNote = signal(0);
  readonly currentNote = computed(() => this.notes[this.activeNote()]);
  readonly canCopy = signal(false);
  readonly copied = signal(false);
  readonly copyText = this.locale === "pt" ? "Copiar" : "Copy";
  readonly copiedText = this.locale === "pt" ? "Copiado ✓" : "Copied ✓";
  readonly copyLabel =
    this.locale === "pt" ? "Copiar endereço de e-mail" : "Copy email address";
  private copyTimer: number | null = null;

  constructor() {
    afterNextRender(() => {
      this.canCopy.set(
        typeof this.document.defaultView?.navigator.clipboard?.writeText ===
          "function",
      );
    });
    inject(DestroyRef).onDestroy(() => {
      if (this.copyTimer !== null) {
        this.document.defaultView?.clearTimeout(this.copyTimer);
      }
    });

    this.document.documentElement.lang = this.t.htmlLang;
    this.seo.update(homePageSeo(this.locale));
  }

  isExperienceOpen(index: string): boolean {
    return this.openExperience().has(index);
  }

  toggleExperience(index: string): void {
    this.openExperience.update((open) => {
      const next = new Set(open);

      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }

      return next;
    });
  }

  selectNote(index: number): void {
    this.activeNote.set(index);
  }

  /** Roving focus for the notes tablist (WAI-ARIA tabs pattern). */
  onNoteKeydown(event: KeyboardEvent): void {
    const last = this.notes.length - 1;
    const current = this.activeNote();
    const next: Record<string, number> = {
      ArrowDown: current === last ? 0 : current + 1,
      ArrowRight: current === last ? 0 : current + 1,
      ArrowUp: current === 0 ? last : current - 1,
      ArrowLeft: current === 0 ? last : current - 1,
      Home: 0,
      End: last,
    };

    if (!(event.key in next)) {
      return;
    }

    event.preventDefault();
    const index = next[event.key];
    this.activeNote.set(index);
    this.document
      .getElementById(`note-tab-${this.notes[index].slug}`)
      ?.focus();
  }

  async copyEmail(): Promise<void> {
    const view = this.document.defaultView;

    try {
      await view?.navigator.clipboard.writeText(this.email);
    } catch {
      return;
    }

    this.copied.set(true);

    if (view) {
      if (this.copyTimer !== null) {
        view.clearTimeout(this.copyTimer);
      }

      this.copyTimer = view.setTimeout(() => this.copied.set(false), 2200);
    }
  }

  get homePath(): string {
    return homeHref(this.locale);
  }

  projectPath(slug: string): string {
    return projectHref(this.locale, slug);
  }
}
