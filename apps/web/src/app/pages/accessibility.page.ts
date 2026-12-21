import { DOCUMENT } from "@angular/common";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import {
  accessibilityHref,
  accessibilityPageSeo,
  accessibilityStatement,
  contactChannels,
  homeHref,
  v2Copy,
  type Locale,
} from "../../../../../shared/content";
import { SiteHeaderComponent } from "../components/site-header.component";
import { SeoService } from "../services/seo.service";

/** Accessibility statement: what the site supports and how to report a barrier. */
@Component({
  selector: "app-accessibility-page",
  imports: [RouterLink, SiteHeaderComponent],
  templateUrl: "./accessibility.page.html",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessibilityPage {
  private readonly document = inject(DOCUMENT);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  readonly locale: Locale =
    this.route.snapshot.data["locale"] === "en" ? "en" : "pt";
  readonly t = v2Copy[this.locale];
  readonly a = accessibilityStatement[this.locale];
  readonly email = contactChannels.email;

  constructor() {
    this.document.documentElement.lang = this.t.htmlLang;
    this.seo.update(accessibilityPageSeo(this.locale));
  }

  get homePath(): string {
    return homeHref(this.locale);
  }

  get alternatePath(): string {
    return accessibilityHref(this.locale === "pt" ? "en" : "pt");
  }
}
