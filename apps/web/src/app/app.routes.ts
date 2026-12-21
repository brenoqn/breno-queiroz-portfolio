import { Routes } from "@angular/router";
import { AccessibilityPage } from "./pages/accessibility.page";
import { CaseStudyPage } from "./pages/case-study.page";
import { HomePage } from "./pages/home.page";
import { ResumePage } from "./pages/resume.page";
import { localePreferenceGuard } from "./services/locale.service";

export const routes: Routes = [
  {
    path: "",
    component: HomePage,
    canActivate: [localePreferenceGuard],
    data: { locale: "pt" },
    title: "Breno Queiroz — Software Engineer",
    pathMatch: "full",
  },
  {
    path: "en",
    component: HomePage,
    canActivate: [localePreferenceGuard],
    data: { locale: "en" },
    title: "Breno Queiroz — Software Engineer",
    pathMatch: "full",
  },
  {
    path: "projetos/:slug",
    component: CaseStudyPage,
    canActivate: [localePreferenceGuard],
    data: { locale: "pt" },
  },
  {
    path: "en/projects/:slug",
    component: CaseStudyPage,
    canActivate: [localePreferenceGuard],
    data: { locale: "en" },
  },
  {
    path: "curriculo",
    component: ResumePage,
    canActivate: [localePreferenceGuard],
    data: { locale: "pt" },
    title: "Currículo — Breno Queiroz",
  },
  {
    path: "en/resume",
    component: ResumePage,
    canActivate: [localePreferenceGuard],
    data: { locale: "en" },
    title: "Resume — Breno Queiroz",
  },
  {
    path: "acessibilidade",
    component: AccessibilityPage,
    canActivate: [localePreferenceGuard],
    data: { locale: "pt" },
    title: "Acessibilidade — Breno Queiroz",
  },
  {
    path: "en/accessibility",
    component: AccessibilityPage,
    canActivate: [localePreferenceGuard],
    data: { locale: "en" },
    title: "Accessibility — Breno Queiroz",
  },
  {
    path: "**",
    redirectTo: "",
  },
];
