import { Directionality } from '@angular/cdk/bidi';
import { isPlatformBrowser } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    Component,
    computed,
    contentChildren,
    effect,
    ElementRef,
    HostListener,
    inject,
    input,
    model,
    numberAttribute,
    PLATFORM_ID,
    signal,
    viewChild,
} from '@angular/core';
import { CarouselArrangement } from './interfaces/carousel-arrangement.interface';
import { CarouselGeometry } from './interfaces/carousel-keyline.interface';
import { CarouselAlignment } from './types/carousel-alignment.type';
import { CarouselLayout } from './types/carousel-layout.type';
import { CarouselOrientation } from './types/carousel-orientation.type';
import { CAROUSEL_STRATEGIES } from './carousel-arrangement';
import {
    buildGeometry,
    resolveItemGeometry,
    resolveState,
    scrollOffsetForIndex,
} from './carousel-keylines';
import { CarouselItem } from './carousel-item/carousel-item';
import { parseCarouselAspectRatio } from './carousel-aspect-ratio';

export { parseCarouselAspectRatio };

/** Grace period after a programmatic scroll before the index is synced back from the DOM. */
const SCROLL_END_FALLBACK = 120;

/** Item width used when `item-size` is unset. */
const DEFAULT_ITEM_SIZE = 200;

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';

/**
 * A Material Design 3 carousel.
 *
 * Items are laid out against a set of keylines — large, medium, small and an off-screen anchor —
 * and adopt the size of whichever keyline they are passing through, so they grow into the focal
 * range and crop away as they leave it.
 *
 * Scrolling is native, which keeps momentum, touch, snapping and the scrollbar intact. Only the
 * visual sizing is derived in TypeScript, and it is written straight to CSS custom properties so
 * scrolling never triggers change detection.
 *
 * All size inputs are in pixels.
 *
 * ```html
 * <md3-carousel [(index)]="selected" [item-size]="200">
 *   @for (photo of photos(); track photo.id) {
 *     <md3-carousel-item>
 *       <img [src]="photo.url" [alt]="photo.alt" />
 *     </md3-carousel-item>
 *   }
 * </md3-carousel>
 * ```
 */
@Component({
    selector: 'md3-carousel',
    templateUrl: './carousel.html',
    styleUrl: './carousel.scss',
    host: {
        'role': 'group',
        'aria-roledescription': 'carousel',
        '[attr.aria-label]': 'label()',
        '[class.md3-snap]': 'snap()',
        '[class.md3-flow]': 'flow()',
        '[class.md3-hero]': 'carouselLayout() === "hero"',
        '[class.md3-full-screen]': 'carouselLayout() === "full-screen"',
    },
})
export class Carousel {
    public carouselLayout = input<CarouselLayout>('multi-browse', {
        alias: 'carousel-layout',
    });

    /** Where the focal items sit within the container. */
    public alignment = input<CarouselAlignment>('start', {
        alias: 'alignment',
    });

    /** Accessible name of the carousel. */
    public label = input<string>('Carousel', {
        alias: 'label',
    });

    /**
     * Preferred width of a large item, in pixels. When unset it is 200, except in `hero`, where
     * large items may grow to twice the carousel's height.
     */
    public itemSize = input<number | undefined, unknown>(undefined, {
        alias: 'item-size',
        transform: (value) => (value === undefined || value === null ? undefined : numberAttribute(value)),
    });

    /** Smallest a small item may shrink to, in pixels. */
    public smallItemSizeMin = input<number, unknown>(40, {
        alias: 'small-item-size-min',
        transform: numberAttribute,
    });

    /** Largest a small item may grow to, in pixels. */
    public smallItemSizeMax = input<number, unknown>(56, {
        alias: 'small-item-size-max',
        transform: numberAttribute,
    });

    /** Space between items, in pixels. When unset it is 8, or 16 in `full-screen`. */
    public gap = input<number | undefined, unknown>(undefined, {
        alias: 'gap',
        transform: (value) => (value === undefined || value === null ? undefined : numberAttribute(value)),
    });

    /**
     * Width-to-height ratio of a fully unmasked item, as a number or a `"16 / 9"` fraction.
     *
     * The solver changes item width as the container resizes, so a fixed height would let the
     * ratio drift. Setting this derives the carousel's height from the solved item width
     * instead, keeping items at a constant shape at every viewport size.
     *
     * Leave it unset to size the carousel with `--md3-carousel-height` in CSS.
     */
    public aspectRatio = input<number | undefined, unknown>(undefined, {
        alias: 'aspect-ratio',
        transform: parseCarouselAspectRatio,
    });

    /**
     * Index of the item leading the focal range. Two-way bindable.
     *
     * Clamped to {@link lastIndex}: the final items share the focal range and are all visible at
     * once, so there is no scroll position where any of them leads on its own. Setting a higher
     * value scrolls to the end and reads back as `lastIndex`.
     */
    public index = model<number>(0);

    /** Items projected into the carousel, in document order. */
    public readonly items = contentChildren<CarouselItem>(CarouselItem, { descendants: true });

    public readonly orientation = computed<CarouselOrientation>(() =>
        this.carouselLayout() === 'full-screen' ? 'vertical' : 'horizontal',
    );

    /** Whether items come to rest on the layout. Only `uncontained` scrolls freely. */
    public readonly snap = computed<boolean>(() => this.carouselLayout() !== 'uncontained');

    private scroller = viewChild.required<ElementRef<HTMLDivElement>>('scroller');
    private content = viewChild.required<ElementRef<HTMLDivElement>>('content');
    private viewport = viewChild.required<ElementRef<HTMLDivElement>>('viewport');

    /** Space available to items, inside the container padding. */
    private width = signal<number>(0);
    private height = signal<number>(0);

    /** Scroll offset of each item in flow mode, read back from the DOM. */
    private flowOffsets = signal<number[]>([]);

    private reducedMotion = signal<boolean>(false);

    private readonly directionality = inject(Directionality, { optional: true });

    /**
     * True when items keep one size and are laid out by the browser: always for `uncontained`
     * and `full-screen`, and for every layout when the user asks for reduced motion.
     */
    public readonly flow = computed<boolean>(() => {
        const layout = this.carouselLayout();
        return layout === 'uncontained' || layout === 'full-screen' || this.reducedMotion();
    });

    private readonly resolvedGap = computed<number>(
        () => this.gap() ?? (this.carouselLayout() === 'full-screen' ? 16 : 8),
    );

    /** A centred hero needs three items; with fewer it stays start-aligned. */
    private readonly resolvedAlignment = computed<CarouselAlignment>(() =>
        this.carouselLayout() === 'hero' && this.items().length < 3 ? 'start' : this.alignment(),
    );

    /**
     * The solved distribution of large, medium and small items. Undefined for the layouts that
     * do not resize items.
     *
     * Gaps are folded into item sizes so the solver only has one quantity to balance. The
     * container grows by one gap to match, so the outer items sit flush with the padding.
     */
    public readonly arrangement = computed<CarouselArrangement | undefined>(() => {
        const layout = this.carouselLayout();
        const width = this.width();
        const itemCount = this.items().length;
        const gap = this.resolvedGap();

        if (layout === 'uncontained' || layout === 'full-screen' || width <= 0 || itemCount === 0) {
            return undefined;
        }

        let itemSize = this.itemSize() ?? DEFAULT_ITEM_SIZE;

        if (layout === 'hero' && this.itemSize() === undefined) {
            // With `aspect-ratio` the height follows the width, so it cannot also limit it.
            itemSize = this.aspectRatio() || this.height() <= 0 ? width : this.height() * 2;
        }

        if (itemSize <= 0) {
            return undefined;
        }

        return CAROUSEL_STRATEGIES[layout].arrange({
            containerSize: width + gap,
            itemSize: itemSize + gap,
            smallSizeMin: this.smallItemSizeMin() + gap,
            smallSizeMax: this.smallItemSizeMax() + gap,
            itemCount,
            alignment: this.resolvedAlignment(),
        });
    });

    /** Keyline geometry, for the layouts that resize items. */
    public readonly geometry = computed<CarouselGeometry | undefined>(() => {
        const arrangement = this.arrangement();

        if (!arrangement || this.flow()) {
            return undefined;
        }

        return buildGeometry(
            arrangement,
            this.resolvedAlignment(),
            this.items().length,
            this.width(),
        );
    });

    /** Scroll offsets that items rest at, one per item. */
    private readonly offsets = computed<number[]>(() => {
        const geometry = this.geometry();

        return geometry
            ? this.items().map((_, index) => scrollOffsetForIndex(geometry, index))
            : this.flowOffsets();
    });

    protected readonly snapPoints = computed<number[]>(() => (this.geometry() ? this.offsets() : []));

    /** Highest index the carousel can rest on. */
    public readonly lastIndex = computed<number>(() => {
        const geometry = this.geometry();

        if (geometry) {
            return geometry.lastIndex;
        }

        const offsets = this.offsets();
        const end = offsets.length ? offsets[offsets.length - 1] : 0;
        const first = offsets.findIndex((offset) => offset >= end - 1);

        return Math.max(first, 0);
    });

    /**
     * Height implied by `aspect-ratio`, in pixels and excluding the container padding, or
     * `undefined` when CSS owns the height.
     */
    public readonly resolvedHeight = computed<number | undefined>(() => {
        const ratio = this.aspectRatio();
        const arrangement = this.arrangement();

        if (!ratio || this.carouselLayout() === 'full-screen') {
            return undefined;
        }

        if (arrangement) {
            return (arrangement.largeSize - this.resolvedGap()) / ratio;
        }

        return this.carouselLayout() === 'uncontained'
            ? (this.itemSize() ?? DEFAULT_ITEM_SIZE) / ratio
            : undefined;
    });

    public readonly atStart = computed<boolean>(() => this.index() <= 0);

    /** True when the carousel cannot scroll any further towards the end. */
    public readonly atEnd = computed<boolean>(() => this.index() >= this.lastIndex());

    private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    private scrollEndTimer: ReturnType<typeof setTimeout> | undefined;
    private frame = 0;
    private appliedIndex = 0;
    private appliedOffset = 0;
    private followTimer: ReturnType<typeof setTimeout> | undefined;

    /**
     * Target of an in-flight programmatic scroll.
     *
     * Smooth scrolling reports intermediate offsets, and reading the index back from those would
     * fight the animation, so index syncing pauses until the target is reached or the user takes
     * over.
     */
    private pendingScroll: number | undefined;

    constructor(private el: ElementRef<HTMLElement>) {
        // ResizeObserver alone would leave the carousel unmeasured until its first callback.
        afterNextRender(() => this.measure());

        effect((onCleanup) => {
            if (!this.isBrowser) {
                return;
            }

            const observer = new ResizeObserver(() => this.measure());
            observer.observe(this.element);

            const query = matchMedia('(prefers-reduced-motion: reduce)');
            const onMotion = () => this.reducedMotion.set(query.matches);
            query.addEventListener('change', onMotion);
            onMotion();

            onCleanup(() => {
                observer.disconnect();
                query.removeEventListener('change', onMotion);
            });
        });

        effect((onCleanup) => {
            if (!this.isBrowser) {
                return;
            }

            const scroller = this.scroller().nativeElement;

            const onScroll = () => this.scheduleGeometry();
            const onScrollEnd = () => this.syncIndexFromScroll();
            const onInteract = () => {
                this.pendingScroll = undefined;
            };

            scroller.addEventListener('scroll', onScroll, { passive: true });
            scroller.addEventListener('scrollend', onScrollEnd);
            scroller.addEventListener('pointerdown', onInteract, { passive: true });
            scroller.addEventListener('wheel', onInteract, { passive: true });
            scroller.addEventListener('touchstart', onInteract, { passive: true });

            onCleanup(() => {
                clearTimeout(this.scrollEndTimer);
                clearTimeout(this.followTimer);
                cancelAnimationFrame(this.frame);
                scroller.removeEventListener('scroll', onScroll);
                scroller.removeEventListener('scrollend', onScrollEnd);
                scroller.removeEventListener('pointerdown', onInteract);
                scroller.removeEventListener('wheel', onInteract);
                scroller.removeEventListener('touchstart', onInteract);
            });
        });

        // Re-place every item whenever the layout or the item list changes.
        afterRenderEffect(() => {
            const height = this.resolvedHeight();

            if (height === undefined) {
                this.element.style.removeProperty('--md3-carousel-aspect-height');
            } else {
                this.element.style.setProperty(
                    '--md3-carousel-aspect-height',
                    `calc(${height}px + 2 * var(--md3-carousel-padding-block))`,
                );
            }

            // A new layout changes the padding without necessarily resizing the carousel, which
            // `ResizeObserver` would not report, so measure again here.
            this.carouselLayout();
            this.measure();
        });

        // Follow the index when it is set from outside. After rendering, and after the effect
        // above, so that a new layout has its scroll range before anything scrolls within it.
        afterRenderEffect(() => {
            const index = this.index();
            const offsets = this.offsets();
            const lastIndex = this.lastIndex();

            if (!offsets.length || !this.isBrowser) {
                return;
            }

            const clamped = Math.min(Math.max(Math.round(index), 0), lastIndex);

            if (clamped !== index) {
                this.index.set(clamped);
                return;
            }

            // Free scrolling leaves items part-way, so only a new index moves the carousel.
            if (!this.snap() && clamped === this.appliedIndex && offsets[clamped] === this.appliedOffset) {
                return;
            }

            this.appliedIndex = clamped;
            this.appliedOffset = offsets[clamped];

            this.followTo(clamped, offsets[clamped]);
        });
    }

    public get element(): HTMLElement {
        return this.el.nativeElement;
    }

    /** True when laid out right-to-left. */
    protected get isRtl(): boolean {
        return this.directionality?.value === 'rtl'
            || getComputedStyle(this.element).direction === 'rtl';
    }

    private get isVertical(): boolean {
        return this.orientation() === 'vertical';
    }

    /**
     * Arrows along the scroll axis move between items; arrows across it leave the carousel for
     * the control before or after it.
     */
    @HostListener('keydown', ['$event'])
    protected onKeydown(event: KeyboardEvent): void {
        const current = this.items().findIndex((item) => item.element === event.target);

        // Keys pressed in controls inside an item belong to those controls.
        if (current < 0) {
            return;
        }

        const horizontal = this.isRtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
        const vertical = ['ArrowDown', 'ArrowUp'];
        const [forward, backward] = this.isVertical ? vertical : horizontal;
        const [leaveAfter, leaveBefore] = this.isVertical ? horizontal : vertical;

        switch (event.key) {
            case forward:
                this.focusItem(current, 1);
                break;
            case backward:
                this.focusItem(current, -1);
                break;
            case 'Home':
                this.focusItem(-1, 1);
                break;
            case 'End':
                this.focusItem(this.items().length, -1);
                break;
            case leaveAfter:
                this.leave(true);
                break;
            case leaveBefore:
                this.leave(false);
                break;
            default:
                return;
        }

        event.preventDefault();
    }

    /** Brings an item focused from the keyboard into the focal range. */
    @HostListener('focusin', ['$event'])
    protected onFocusIn(event: FocusEvent): void {
        const target = event.target;

        if (!(target instanceof Element) || !target.matches(':focus-visible')) {
            return;
        }

        const index = this.items().findIndex((item) => item.element.contains(target));

        if (index >= 0 && !this.items()[index].isFocal()) {
            this.scrollToIndex(index);
        }
    }

    /** Scrolls until `index` leads the focal range, clamping to {@link lastIndex}. */
    public scrollToIndex(index: number, behavior: ScrollBehavior = 'smooth'): void {
        const offsets = this.offsets();

        if (!offsets.length) {
            return;
        }

        const clamped = Math.min(Math.max(Math.round(index), 0), this.lastIndex());

        this.appliedIndex = clamped;
        this.appliedOffset = offsets[clamped];
        this.index.set(clamped);
        this.scrollTo(offsets[clamped], behavior);
    }

    public next(): void {
        this.scrollToIndex(this.index() + 1);
    }

    public previous(): void {
        this.scrollToIndex(this.index() - 1);
    }

    /**
     * Scrolls to an index set from outside, once the DOM has caught up with it. A new layout
     * changes the scroll range and snap points over a render or two, and scrolling before then
     * lands on the old ones.
     */
    private followTo(index: number, offset: number, attempts = 20): void {
        clearTimeout(this.followTimer);
        this.followTimer = setTimeout(() => {
            if (attempts > 0 && !this.isRendered(index, offset)) {
                this.followTo(index, offset, attempts - 1);
            } else if (Math.abs(this.scrollOffset() - offset) > 1) {
                this.scrollTo(offset, 'smooth');
            }
        }, 16);
    }

    private isRendered(index: number, offset: number): boolean {
        const scroller = this.scroller().nativeElement;
        const classes = this.element.classList;
        const max = this.isVertical
            ? scroller.scrollHeight - scroller.clientHeight
            : scroller.scrollWidth - scroller.clientWidth;
        const snaps = scroller.querySelectorAll<HTMLElement>('.md3-carousel-snap');

        if (
            offset > max + 1 ||
            classes.contains('md3-flow') !== this.flow() ||
            classes.contains('md3-full-screen') !== this.isVertical
        ) {
            return false;
        }

        return this.geometry()
            ? Math.abs(parseFloat(snaps[index]?.style.insetInlineStart ?? '') - offset) <= 1
            : snaps.length === 0;
    }

    private focusItem(from: number, step: number): void {
        const items = this.items();

        for (let index = from + step; index >= 0 && index < items.length; index += step) {
            if (!items[index].disabled()) {
                items[index].element.focus({ preventScroll: true });
                return;
            }
        }
    }

    private leave(forward: boolean): void {
        const side = forward ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING;
        const outside = Array.from(
            this.element.ownerDocument.querySelectorAll<HTMLElement>(FOCUSABLE),
        ).filter(
            (node) =>
                !this.element.contains(node) &&
                !node.contains(this.element) &&
                node.tabIndex >= 0 &&
                !node.matches(':disabled') &&
                node.getClientRects().length > 0 &&
                (this.element.compareDocumentPosition(node) & side) !== 0,
        );

        outside[forward ? 0 : outside.length - 1]?.focus();
    }

    private measure(): void {
        if (!this.isBrowser) {
            return;
        }

        const scroller = this.scroller().nativeElement;
        const bleed = parseFloat(getComputedStyle(this.element).getPropertyValue('--md3-carousel-bleed'));
        const fontSize = parseFloat(getComputedStyle(this.element).fontSize);
        const style = getComputedStyle(scroller);

        // In flow mode the scroller spans the whole carousel, so the padding comes off here.
        const inset = this.flow()
            ? this.paddingInline(fontSize)
            : (bleed || 0) * fontSize;

        this.width.set(Math.max(0, scroller.clientWidth - 2 * inset));
        this.height.set(
            Math.max(0, scroller.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)),
        );

        this.applyLayout();
    }

    private paddingInline(fontSize: number): number {
        const value = getComputedStyle(this.element).getPropertyValue('--md3-carousel-padding-inline');
        return (parseFloat(value) || 0) * fontSize;
    }

    /** Current scroll position as a positive offset from the logical start edge. */
    private scrollOffset(): number {
        const scroller = this.scroller().nativeElement;

        // Right-to-left containers report `scrollLeft` as negative moving away from the start.
        return this.isVertical ? scroller.scrollTop : Math.abs(scroller.scrollLeft);
    }

    private scrollTo(offset: number, behavior: ScrollBehavior): void {
        if (!this.isBrowser) {
            return;
        }

        this.pendingScroll = offset;
        this.scroller().nativeElement.scrollTo({
            ...(this.isVertical ? { top: offset } : { left: this.isRtl ? -offset : offset }),
            behavior: this.reducedMotion() ? 'auto' : behavior,
        });

        this.scheduleIndexSync();
    }

    private scheduleGeometry(): void {
        if (!this.frame) {
            this.frame = requestAnimationFrame(() => {
                this.frame = 0;
                this.applyScroll();
            });
        }

        this.scheduleIndexSync();
    }

    /** `scrollend` is not universally supported, so back it with a timer. */
    private scheduleIndexSync(): void {
        clearTimeout(this.scrollEndTimer);
        this.scrollEndTimer = setTimeout(() => this.syncIndexFromScroll(), SCROLL_END_FALLBACK);
    }

    private syncIndexFromScroll(): void {
        const offsets = this.offsets();

        if (!offsets.length || !this.isBrowser) {
            return;
        }

        const offset = this.scrollOffset();

        // Wait for a programmatic scroll to land.
        if (this.pendingScroll !== undefined) {
            if (Math.abs(offset - this.pendingScroll) > 1) {
                return;
            }

            this.pendingScroll = undefined;
        }

        // Trailing items can share a scroll offset, so an index already resolving here stays.
        if (Math.abs((offsets[this.index()] ?? -1) - offset) <= 1) {
            return;
        }

        let index = 0;

        offsets.forEach((candidate, i) => {
            if (Math.abs(candidate - offset) < Math.abs(offsets[index] - offset)) {
                index = i;
            }
        });

        this.appliedIndex = index;
        this.appliedOffset = offsets[index];
        this.index.set(index);
    }

    /** Applies the current layout to the container and every item. */
    private applyLayout(): void {
        const items = this.items();
        const geometry = this.geometry();
        const style = this.element.style;
        const flow = this.flow();
        const gap = this.resolvedGap();
        const layout = this.carouselLayout();
        const width = this.width();
        const arrangement = this.arrangement();
        const centered = this.resolvedAlignment() === 'center';
        const height = this.height();

        style.setProperty('--md3-carousel-gap', `${gap}px`);

        items.forEach((item, index) => {
            const position = `${index + 1} of ${items.length}`;
            item.element.setAttribute(
                'aria-label',
                item.label() ? `${item.label()}, ${position}` : position,
            );
        });

        if (flow) {
            const fullScreen = layout === 'full-screen';
            const snap = !this.snap() ? 'none' : centered ? 'center' : 'start';
            const fallback = arrangement
                ? arrangement.largeSize - gap
                : this.itemSize() ?? DEFAULT_ITEM_SIZE;
            const sizes = items.map((item) => {
                const ratio = layout === 'uncontained' ? item.aspectRatio() : undefined;
                return ratio && height > 0
                    ? height * Math.min(Math.max(ratio, 9 / 16), 16 / 9)
                    : fallback;
            });

            // A centred carousel pads both ends so the first and last items can reach the middle.
            if (centered && !fullScreen && sizes.length) {
                const inset = this.paddingInline(parseFloat(getComputedStyle(this.element).fontSize));
                const pad = Math.max(inset, (width + 2 * inset - sizes[0]) / 2);
                style.setProperty('--md3-carousel-flow-padding', `${pad}px`);
            } else {
                style.removeProperty('--md3-carousel-flow-padding');
            }

            items.forEach((item, index) => item.applyFlow(sizes[index], snap, fullScreen));
            this.measureFlow(centered && !fullScreen);
        } else {
            style.removeProperty('--md3-carousel-flow-padding');

            if (geometry) {
                style.setProperty('--md3-carousel-scroll-size', `${geometry.scrollSize}px`);
                style.setProperty('--md3-carousel-viewport-size', `${width}px`);
            }
        }

        this.applyScroll();
    }

    /** Reads where each item rests from the browser's own layout. */
    private measureFlow(centered: boolean): void {
        const scroller = this.scroller().nativeElement;
        const content = this.content().nativeElement.getBoundingClientRect();
        const vertical = this.isVertical;
        const rtl = this.isRtl;
        const viewport = vertical ? scroller.clientHeight : scroller.clientWidth;
        const total = vertical ? scroller.scrollHeight : scroller.scrollWidth;
        const maxScroll = Math.max(0, total - viewport);
        const padding = parseFloat(getComputedStyle(this.viewport().nativeElement).paddingInlineStart) || 0;

        const offsets = this.items().map((item) => {
            const rect = item.element.getBoundingClientRect();
            const size = vertical ? rect.height : rect.width;
            const start = vertical
                ? rect.top - content.top
                : rtl ? content.right - rect.right : rect.left - content.left;
            const lead = centered ? (viewport - size) / 2 : vertical ? 0 : padding;

            return Math.min(Math.max(start - lead, 0), maxScroll);
        });

        const current = this.flowOffsets();

        if (offsets.length !== current.length || offsets.some((o, i) => Math.abs(o - current[i]) > 0.5)) {
            this.flowOffsets.set(offsets);
        }
    }

    /**
     * Writes everything that depends on the scroll position. Runs on every scroll frame, so it
     * touches the DOM directly.
     */
    private applyScroll(): void {
        const items = this.items();
        const geometry = this.geometry();
        const offset = this.scrollOffset();

        if (geometry) {
            const gap = this.resolvedGap();
            const width = this.width();
            const state = resolveState(geometry, offset);

            items.forEach((item, index) => {
                const placed = resolveItemGeometry(geometry, state, index, offset);
                const before = index * geometry.itemSize < offset;

                item.applyGeometry(
                    placed.isVisible ? placed : { ...placed, offset: before ? 0 : width },
                    geometry.itemSize,
                );

                const center = placed.offset + (placed.maskedSize - gap) / 2;
                item.applyParallax(placed.isVisible && width > 0 ? 1 - (2 * center) / width : 0);
            });

            return;
        }

        if (!this.flow()) {
            return;
        }

        const bounds = this.scroller().nativeElement.getBoundingClientRect();
        const vertical = this.isVertical;
        const extent = vertical ? bounds.height : bounds.width;

        items.forEach((item) => {
            const rect = item.element.getBoundingClientRect();
            const start = vertical ? rect.top - bounds.top : rect.left - bounds.left;
            const size = vertical ? rect.height : rect.width;
            const center = start + size / 2;

            item.update(size, 0, 'large', start >= -1 && start + size <= extent + 1);
            item.applyParallax(extent > 0 ? 1 - (2 * center) / extent : 0);
        });
    }
}
