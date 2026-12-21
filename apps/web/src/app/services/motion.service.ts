import { DOCUMENT } from "@angular/common";
import { inject, Injectable, signal } from "@angular/core";
import {
  MOTION_STORAGE_KEY,
  REDUCED_MOTION_QUERY,
} from "../../../../../shared/preferences";

/**
 * Motion preference for the site. The system setting (prefers-reduced-motion)
 * always wins; on top of it, visitors can turn motion off in the header, which
 * is stored and exposed as html[data-motion="reduced"] for the stylesheet.
 */
@Injectable({ providedIn: "root" })
export class MotionService {
  private readonly document = inject(DOCUMENT);
  private readonly siteReduced = signal(
    this.document.documentElement.dataset["motion"] === "reduced",
  );
  private readonly systemReducedState = signal(false);

  /** The system asks for less motion: the site toggle is not needed. */
  readonly systemReduced = this.systemReducedState.asReadonly();
  readonly siteReducedMotion = this.siteReduced.asReadonly();

  constructor() {
    const view = this.document.defaultView;
    const query = view?.matchMedia?.(REDUCED_MOTION_QUERY);

    if (query) {
      this.systemReducedState.set(query.matches);
      query.addEventListener?.("change", (event) =>
        this.systemReducedState.set(event.matches),
      );
    }
  }

  reduced(): boolean {
    return this.siteReduced() || this.systemReducedState();
  }

  toggle(): void {
    this.setReduced(!this.siteReduced());
  }

  setReduced(reduced: boolean): void {
    this.siteReduced.set(reduced);
    const root = this.document.documentElement;

    if (reduced) {
      root.dataset["motion"] = "reduced";
    } else {
      delete root.dataset["motion"];
    }

    try {
      const storage = this.document.defaultView?.localStorage;

      if (reduced) {
        storage?.setItem(MOTION_STORAGE_KEY, "reduced");
      } else {
        storage?.removeItem(MOTION_STORAGE_KEY);
      }
    } catch {
      // The in-memory preference still works when storage is unavailable.
    }
  }
}
