import {
  AfterViewInit,
  Directive,
  ElementRef,
  inject,
  NgZone,
  OnDestroy,
} from "@angular/core";
import { prefersReducedMotion } from "../../../../../shared/preferences";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#_";
const DURATION_MS = 420;

/**
 * Terminal-style "decode": when the element first enters the viewport, its
 * characters scramble and resolve left to right. The scramble runs in an
 * aria-hidden overlay on top of the (transparent) real text, so screen readers
 * and the DOM always hold the final words. Used on monospace eyebrows, where
 * the overlay wraps exactly like the text below it. Skipped when motion is
 * reduced (system setting or the site's motion toggle).
 */
@Directive({ selector: "[appDecode]" })
export class DecodeTextDirective implements AfterViewInit, OnDestroy {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private observer: IntersectionObserver | null = null;
  private frameId: number | null = null;
  private overlay: HTMLSpanElement | null = null;

  ngAfterViewInit(): void {
    const host = this.element.nativeElement;
    const view = host.ownerDocument.defaultView;

    if (
      !view ||
      !("IntersectionObserver" in view) ||
      prefersReducedMotion(view)
    ) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      this.observer = new view.IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            this.observer?.disconnect();
            this.observer = null;
            this.start(view);
          }
        },
        { threshold: 0.6 },
      );
      this.observer.observe(host);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.stop();
  }

  private start(view: Window): void {
    const host = this.element.nativeElement;
    const original = host.textContent ?? "";

    if (!original.trim() || prefersReducedMotion(view)) {
      return;
    }

    const overlay = host.ownerDocument.createElement("span");
    overlay.className = "decode-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.color = view.getComputedStyle(host).color;
    overlay.textContent = original;
    host.classList.add("is-decoding");
    host.appendChild(overlay);
    this.overlay = overlay;

    const total = original.length;
    const startedAt = view.performance.now();

    const render = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / DURATION_MS);
      let revealed = Math.floor(progress * total);
      let next = "";

      for (const character of original) {
        if (revealed > 0 || !/[\p{L}\p{N}]/u.test(character)) {
          next += character;
        } else {
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        revealed -= 1;
      }

      overlay.textContent = next;

      if (progress < 1) {
        this.frameId = view.requestAnimationFrame(render);
        return;
      }

      this.stop();
    };

    this.frameId = view.requestAnimationFrame(render);
  }

  private stop(): void {
    const host = this.element.nativeElement;
    const view = host.ownerDocument.defaultView;

    if (this.frameId !== null) {
      view?.cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }

    this.overlay?.remove();
    this.overlay = null;
    host.classList.remove("is-decoding");
  }
}
