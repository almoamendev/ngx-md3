import { afterNextRender, booleanAttribute, Component, computed, effect, ElementRef, input, signal } from '@angular/core';

// Number of morph segments (keyTimes minus one) and the morph/rotation duration ratio, matching the template.
const MORPH_SEGMENTS = 13;
const MORPH_DURATION_FACTOR = 14;

@Component({
    selector: 'md3-loading-indicator',
    imports: [],
    templateUrl: './loading-indicator.html',
    styleUrl: './loading-indicator.scss',
})
export class LoadingIndicator {
    public contained = input<boolean, unknown>(false, {
        transform: booleanAttribute
    });
    public size = input<number>(48);
    public color = input<'primary' | 'secondary' | 'tertiary'>('primary');

    public dpSize = computed(() => {
        const fontSize = this.getHostFontSize();
        return Number((this.size() / fontSize).toFixed(4));
    });

    // SMIL values (Safari can't animate the CSS `d` property), kept in sync with the motion tokens.
    public morphDuration = signal('4.2s');
    public morphSplines = signal(Array(MORPH_SEGMENTS).fill('0.3 1 0.3 1').join(';'));

    constructor(
        private el: ElementRef,
    ) {
        afterNextRender(() => this.readMotionTokens());

        effect((onCleanup) => {
            const color = 'md3-color-' + this.color();
            this.element.classList.add(color);

            onCleanup(() => {
                this.element.classList.remove(color);
            });
        });
    }

    public get element(): HTMLElement {
        return this.el.nativeElement as HTMLElement;
    }

    private getHostFontSize(): number {
        if (typeof getComputedStyle === 'undefined') {
            return 16;
        }

        return Number.parseFloat(getComputedStyle(this.element).fontSize) || 16;
    }

    private readMotionTokens(): void {
        const style = getComputedStyle(this.element);

        const duration = style.getPropertyValue('--md-motion-expressive-slow-effects-duration').trim();
        const match = /^([\d.]+)(ms|s)$/.exec(duration);
        if (match) {
            const ms = Number.parseFloat(match[1]) * (match[2] === 's' ? 1000 : 1);
            this.morphDuration.set(`${ms * MORPH_DURATION_FACTOR}ms`);
        }

        const easing = style.getPropertyValue('--md-motion-expressive-slow-effects-easing').trim();
        const bezier = /^cubic-bezier\(([^)]+)\)$/.exec(easing);
        if (bezier) {
            const [x1, y1, x2, y2] = bezier[1].split(',').map((n) => Number.parseFloat(n));
            if ([x1, y1, x2, y2].every(Number.isFinite)) {
                // SMIL keySplines only accept values within 0..1, so overshoot is clamped.
                const clamp = (n: number) => Math.min(1, Math.max(0, n));
                const spline = [x1, y1, x2, y2].map(clamp).join(' ');
                this.morphSplines.set(Array(MORPH_SEGMENTS).fill(spline).join(';'));
            }
        }
    }
}
