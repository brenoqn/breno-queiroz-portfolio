import { DOCUMENT } from "@angular/common";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import {
  capabilityGroups,
  contactChannels,
  displayUrl,
  experience,
  homeHref,
  projectHref,
  projects,
  resumeHref,
  resumePageSeo,
  resumeProfile,
  SITE_ORIGIN,
  v2Copy,
  whatsappHref,
  type Locale,
} from "../../../../../shared/content";
import { SiteHeaderComponent } from "../components/site-header.component";
import { SeoService } from "../services/seo.service";

/**
 * Printable résumé built from the same typed content as the portfolio, so the
 * page, the PDF ("Save as PDF" in the print dialog) and the site never drift.
 */
@Component({
  selector: "app-resume-page",
  imports: [RouterLink, SiteHeaderComponent],
  templateUrl: "./resume.page.html",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumePage {
  private readonly document = inject(DOCUMENT);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  readonly locale: Locale =
    this.route.snapshot.data["locale"] === "en" ? "en" : "pt";
  readonly t = v2Copy[this.locale];
  readonly r = this.t.resume;
  readonly profile = resumeProfile;
  readonly contact = contactChannels;
  readonly experience = experience.filter((item) => item.published);
  /** Professional cases already appear under experience. */
  readonly projects = projects.filter((project) => project.origin !== "professional");
  readonly skills = capabilityGroups;
  readonly linkedinLabel = displayUrl(contactChannels.linkedinUrl);
  readonly githubLabel = displayUrl(contactChannels.githubUrl);
  readonly portfolioUrl = `${SITE_ORIGIN}${homeHref(this.locale)}`;
  readonly portfolioLabel = displayUrl(this.portfolioUrl);
  readonly whatsappUrl = contactChannels.whatsapp
    ? whatsappHref(contactChannels.whatsapp, this.t.contact.whatsappMessage)
    : null;

  constructor() {
    this.document.documentElement.lang = this.t.htmlLang;
    this.seo.update(resumePageSeo(this.locale));
  }

  get homePath(): string {
    return homeHref(this.locale);
  }

  get alternatePath(): string {
    return resumeHref(this.locale === "pt" ? "en" : "pt");
  }

  projectPath(slug: string): string {
    return projectHref(this.locale, slug);
  }

  projectUrl(slug: string): string {
    return `${SITE_ORIGIN}${projectHref(this.locale, slug)}`;
  }

  print(): void {
    this.document.defaultView?.print();
  }
}
