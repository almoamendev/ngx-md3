import { booleanAttribute, Component, effect, ElementRef, input, signal } from '@angular/core';
import { StateComponent } from '@almoamendev/ngx-md3/core';
import { parseCarouselAspectRatio } from '../carousel-aspect-ratio';
import { CarouselItemGeometry } from '../interfaces/carousel-keyline.interface';
import { CarouselItemSize } from '../types/carousel-item-size.type';

/**
 * A single item within an `md3-carousel`.
 *
 * The item is a clipping box whose content stays at full size, so scrolling crops the item
 * towards its centre rather than squashing it. Content should be full-bleed — an image or a
 * background that reaches the edges — or the crop will reveal empty space.
 *
 * Position and size are written straight to CSS custom properties by the parent carousel, so
 * styling never waits on change detection. The same values are mirrored onto signals and onto
 * `md3-large` / `md3-medium` / `md3-small` classes, so content can react to the item's size
 * either declaratively or from a stylesheet.
 */
@Component({
    selector: 'md3-carousel-item, a[md3-carousel-item]',
    templateUrl: './carousel-item.html',
    styleUrl: './carousel-item.scss',
    hostDirectives: [StateComponent],
    host: {
        '[attr.role]': 'isLink ? null : "group"',
        '[attr.aria-roledescription]': 'isLink ? null : "slide"',
        '[attr.tabindex]': 'disabled() ? -1 : 0',
        '[attr.aria-disabled]': 'disabled() || null',
        '[class.disabled]': 'disabled()',
        '(keydown)': 'onKeydown($event)',
    },
})
export class CarouselItem {
    /** Accessible name, announced ahead of the item's position ("Sunset, 2 of 8"). */
    public readonly label = input<string>('');

    public readonly disabled = input<boolean, unknown>(false, {
        transform: booleanAttribute,
    });

    /**
     * Width-to-height ratio of this item in the `uncontained` layout, held between 9:16 and
     * 16:9. Giving items different ratios produces the multi-aspect ratio layout.
     */
    public readonly aspectRatio = input<number | undefined, unknown>(undefined, {
        alias: 'aspect-ratio',
        transform: parseCarouselAspectRatio,
    });

    /** 0 while the item is fully unmasked, approaching 1 as it crops away. */
    public readonly maskRatio = signal<number>(0);

    /** Current rendered size of the item, in pixels. */
    public readonly maskedSize = signal<number>(0);

    /** True while the item rests in the carousel's focal range. */
    public readonly isFocal = signal<boolean>(false);

    /**
     * Which of the arrangement's three sizes the item currently reads as.
     *
     * Mirrored onto the element as `md3-large`, `md3-medium` or `md3-small`.
     */
    public readonly size = signal<CarouselItemSize>('large');

    protected readonly isLink: boolean;

    constructor(private el: ElementRef<HTMLElement>) {
        this.isLink = el.nativeElement.tagName === 'A';

        effect((onCleanup) => {
            const size = 'md3-' + this.size();
            this.element.classList.add(size);

            onCleanup(() => {
                this.element.classList.remove(size);
            });
        });
    }

    public get element(): HTMLElement {
        return this.el.nativeElement;
    }

    /** Space and Enter activate a focused item, the same as clicking it. */
    protected onKeydown(event: KeyboardEvent): void {
        if (event.target !== this.element || this.disabled()) {
            return;
        }

        // Links already click themselves on Enter.
        if (event.key === ' ' || (event.key === 'Enter' && !this.isLink)) {
            event.preventDefault();
            this.element.click();
        }
    }

    /**
     * Applies a resolved placement.
     *
     * Called from the carousel's scroll handler on every frame, so this writes to the DOM
     * directly and only touches signals when a value actually changes.
     */
    public applyGeometry(geometry: CarouselItemGeometry, itemSize: number): void {
        const style = this.element.style;

        this.element.classList.remove('md3-flow-item', 'md3-full-screen-item');
        this.element.classList.toggle('md3-offscreen', !geometry.isVisible);
        style.setProperty('--md3-carousel-item-size', `${geometry.maskedSize}px`);
        style.setProperty('--md3-carousel-item-full-size', `${itemSize}px`);
        style.setProperty('--md3-carousel-item-offset', `${geometry.offset}px`);
        style.setProperty('--md3-carousel-item-mask-ratio', `${geometry.maskRatio}`);

        this.update(geometry.maskedSize, geometry.maskRatio, geometry.size, geometry.isFocal);
    }

    /** Lays the item out at a fixed size; `basis` is ignored for full-screen items. */
    public applyFlow(basis: number, snap: string, fullScreen: boolean): void {
        const style = this.element.style;

        this.element.classList.remove('md3-offscreen');
        this.element.classList.add('md3-flow-item');
        this.element.classList.toggle('md3-full-screen-item', fullScreen);
        style.setProperty('--md3-carousel-item-basis', `${basis}px`);
        style.setProperty('--md3-carousel-item-snap', snap);
    }

    /** Position of the item relative to the centre of the carousel, from -1 to 1. */
    public applyParallax(value: number): void {
        this.element.style.setProperty(
            '--md3-carousel-item-parallax',
            `${Math.min(Math.max(value, -1), 1)}`,
        );
    }

    public update(maskedSize: number, maskRatio: number, size: CarouselItemSize, isFocal: boolean): void {
        this.maskedSize.set(maskedSize);
        this.maskRatio.set(maskRatio);
        this.size.set(size);
        this.isFocal.set(isFocal);
        this.element.classList.toggle('md3-focal', isFocal);
    }
}
