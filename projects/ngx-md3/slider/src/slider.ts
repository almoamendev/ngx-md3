import {
    booleanAttribute, Component, computed, contentChild, contentChildren, DestroyRef, effect, ElementRef, inject,
    input, signal, viewChild,
} from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { SliderSize } from './types/slider-size.type';
import { SliderOrientation } from './types/slider-orientation.type';
import { InputElement, boundFieldState } from '@almoamendev/ngx-md3/core';
import { TypeLabel } from '@almoamendev/ngx-md3/typography';
import { IconElement } from '@almoamendev/ngx-md3/icon';

/** Measurements from the Material 3 slider spec, in dp. */
const HANDLE_WIDTH = 4;
const HANDLE_WIDTH_ACTIVE = 2;
const HANDLE_GAP = 6;
const STOP_SIZE = 4;
/** Distance from the end of the track to the centre of a stop indicator. */
const STOP_INSET = 8;
/** Stops closer together than this are unreadable, so only the end stops are drawn. */
const STOP_MIN_SPACING = 8;
const INSET_ICONS: Partial<Record<SliderSize, { size: number; padding: number }>> = {
    'medium': { size: 24, padding: 8 },
    'large': { size: 24, padding: 8 },
    'x-large': { size: 32, padding: 12 },
};

/** How far a finger travels along the track before a touch counts as a drag. */
const TOUCH_SLOP = 4;
/** The shortest time the value label stays up, so that a quick tap still shows it. */
const PRESS_LINGER_MS = 500;

interface Segment {
    active: boolean;
    start: number;
    length: number;
}

interface Stop {
    position: number;
    active: boolean;
}

interface Handle {
    position: number;
    width: number;
    text: string;
    pressed: boolean;
    focused: boolean;
}

interface Press {
    pointerId: number;
    index: number;
    x: number;
    y: number;
    startValue: string;
    dragging: boolean;
}

@Component({
    selector: 'md3-slider',
    imports: [
        TypeLabel,
    ],
    templateUrl: './slider.html',
    styleUrl: './slider.scss',
    host: {
        '[class.md3-vertical]': 'vertical()',
        '[class.md3-disabled]': 'disabled()',
        '[class.md3-dragging]': 'dragging()',
        '(pointerdown)': 'onPointerDown($event)',
        '(pointermove)': 'onPointerMove($event)',
        '(pointerup)': 'onPointerUp($event)',
        '(pointercancel)': 'onPointerCancel($event)',
        '(lostpointercapture)': 'onPointerCancel($event)',
        '(focusin)': 'onFocusIn($event)',
        '(focusout)': 'onFocusOut()',
        '(keydown)': 'onKeyDown($event)',
    },
})
export class Slider {
    public sliderSize = input<SliderSize>('x-small', {
        alias: 'slider-size',
    });
    public orientation = input<SliderOrientation>('horizontal');
    public centered = input<boolean, unknown>(false, {
        transform: booleanAttribute,
    });
    public showStops = input<boolean, unknown>(false, {
        alias: 'show-stops',
        transform: booleanAttribute,
    });
    public showValueLabel = input<boolean, unknown>(false, {
        alias: 'show-value-label',
        transform: booleanAttribute,
    });
    public valueFormatter = input<(value: number) => string>((v) => String(v), {
        alias: 'value-formatter'
    });

    private inputs = contentChildren(InputElement);
    private iconElement = contentChild(IconElement);
    private hasIcon = computed(() => this.iconElement() !== undefined);
    private formFields = contentChildren(InputElement, { read: FormField });
    private fieldStates = [
        boundFieldState(computed(() => this.formFields()[0])),
        boundFieldState(computed(() => this.formFields()[1])),
    ];
    private track = viewChild.required<ElementRef<HTMLElement>>('track');

    /** The value of the slider, or the lower value of a range slider. */
    public value = signal<number>(0);
    /** The upper value of a range slider. */
    public valueEnd = signal<number>(0);
    public min = signal<number>(0);
    public max = signal<number>(100);
    /** `null` for `step="any"`. */
    public step = signal<number | null>(1);
    public progress = computed(() => this.percentOf(this.value()));
    public progressEnd = computed(() => this.percentOf(this.valueEnd()));

    /** Two projected inputs make a range slider. */
    protected range = computed(() => this.inputs().length > 1);
    protected vertical = computed(() => this.orientation() === 'vertical');
    protected disabled = signal(false);
    protected dragging = signal(false);

    private trackLength = signal(0);
    private unit = signal(1);
    private pressedIndex = signal<number | null>(null);
    private focusedIndex = signal<number | null>(null);
    private press: Press | null = null;
    private focusingByPointer = false;
    private releaseTimer: ReturnType<typeof setTimeout> | undefined;
    private pressedAt = 0;

    private fractions = computed(() => {
        const first = this.progress() / 100;
        return this.range() ? [first, this.progressEnd() / 100] : [first];
    });

    /** Positions of every step, when they are far enough apart to be drawn. */
    private stepFractions = computed<number[] | null>(() => {
        const step = this.step();
        const range = this.max() - this.min();
        if (!this.showStops() || step === null || range <= 0) {
            return null;
        }

        const intervals = range / step;
        const usable = this.trackLength() - 2 * STOP_INSET * this.unit();
        if (usable / intervals < STOP_MIN_SPACING * this.unit()) {
            return null;
        }

        return Array.from(
            { length: Math.floor(intervals + 1e-6) + 1 },
            (_, i) => (i * step) / range,
        );
    });

    protected handles = computed<Handle[]>(() => {
        const values = [this.value(), this.valueEnd()];
        const pressed = this.pressedIndex();
        const focused = pressed === null ? this.focusedIndex() : null;

        return this.fractions().map((fraction, i) => {
            const isPressed = pressed === i;
            const isFocused = focused === i;

            return {
                position: this.positionOf(fraction),
                width: (isPressed || isFocused ? HANDLE_WIDTH_ACTIVE : HANDLE_WIDTH) * this.unit(),
                text: this.valueFormatter()(values[i]),
                pressed: isPressed,
                focused: isFocused,
            };
        });
    });

    protected segments = computed<Segment[]>(() => {
        const length = this.trackLength();
        const [first, second] = this.handles();
        const gap = (handle: Handle) => handle.width / 2 + HANDLE_GAP * this.unit();
        const segment = (active: boolean, start: number, end: number): Segment => ({
            active,
            start: Math.max(0, start),
            length: Math.max(0, Math.min(length, end) - Math.max(0, start)),
        });

        if (second) {
            return [
                segment(false, 0, first.position - gap(first)),
                segment(true, first.position + gap(first), second.position - gap(second)),
                segment(false, second.position + gap(second), length),
            ];
        }

        if (this.centered()) {
            const middle = length / 2;
            const position = first.position;
            const low = Math.min(position, middle);
            const high = Math.max(position, middle);

            return [
                segment(false, 0, low - gap(first)),
                segment(
                    true,
                    low + (position < middle ? gap(first) : 0),
                    high - (position > middle ? gap(first) : 0),
                ),
                segment(false, high + gap(first), length),
            ];
        }

        return [
            segment(true, 0, first.position - gap(first)),
            segment(false, first.position + gap(first), length),
        ];
    });

    protected stops = computed<Stop[]>(() => {
        const length = this.trackLength();
        const unit = this.unit();
        const inset = STOP_INSET * unit;
        const steps = this.stepFractions();
        const bothEnds = this.range() || this.centered();
        const positions = steps
            ? steps.map((fraction) => inset + fraction * (length - 2 * inset))
            : bothEnds ? [inset, length - inset] : [length - inset];

        const handles = this.handles();
        const active = this.segments().filter((segment) => segment.active);
        const middle = length / 2;

        return positions
            .filter((position) => {
                const underHandle = handles.some((handle) =>
                    Math.abs(position - handle.position)
                    < handle.width / 2 + (HANDLE_GAP + STOP_SIZE / 2) * unit);
                const inCentreGap = this.centered() && !this.range()
                    && handles[0].position !== middle
                    && Math.abs(position - middle) < (HANDLE_GAP + HANDLE_WIDTH / 2) * unit;

                const icon = this.icon();
                const underIcon = icon !== null && this.hasIcon()
                    && position > icon.position - STOP_SIZE * unit
                    && position < icon.position + icon.size + STOP_SIZE * unit;

                return length > 0 && !underHandle && !inCentreGap && !underIcon;
            })
            .map((position) => ({
                position,
                active: active.some((segment) =>
                    position >= segment.start && position <= segment.start + segment.length),
            }));
    });

    /** Standard M, L and XL sliders hold an icon, which moves off a too short active track. */
    protected icon = computed(() => {
        const spec = INSET_ICONS[this.sliderSize()];
        if (!spec || this.range() || this.centered()) {
            return null;
        }

        const [active, inactive] = this.segments();
        const padding = spec.padding * this.unit();
        const fits = active.length >= spec.size * this.unit() + 2 * padding;

        return {
            position: fits ? padding : inactive.start + padding,
            active: fits,
            size: spec.size * this.unit(),
        };
    });

    constructor(private el: ElementRef<HTMLElement>) {
        effect((onCleanup) => {
            const size = 'md3-' + this.sliderSize();
            this.element.classList.add(size);

            onCleanup(() => {
                this.element.classList.remove(size);
            });
        });

        effect(() => {
            this.element.style.setProperty('--slider-progress', `${this.progress()}%`);
        });

        effect(() => {
            const texts = this.handles().map((handle) => handle.text);
            this.nativeInputs.forEach((input, i) => input.setAttribute('aria-valuetext', texts[i]));
        });

        effect(() => {
            const orientation = this.orientation();
            this.nativeInputs.forEach((input) => input.setAttribute('aria-orientation', orientation));
        });

        effect((onCleanup) => {
            const inputs = this.inputs().map((directive) => directive.nativeElement);
            const cleanups = inputs.map((input) => {
                const sync = () => this.syncState();
                input.addEventListener('input', sync);
                input.addEventListener('change', sync);
                const stopWatching = this.watchProgrammaticChanges(input);

                return () => {
                    input.removeEventListener('input', sync);
                    input.removeEventListener('change', sync);
                    stopWatching();
                };
            });
            this.syncState();

            onCleanup(() => cleanups.forEach((cleanup) => cleanup()));
        });

        // FormField writes the value and `disabled` to the input; only the visuals are left.
        effect(() => {
            this.fieldStates.forEach((state, i) => {
                const field = state();
                if (!field) {
                    return;
                }

                const value = Number(field.controlValue() ?? this.min());
                this.syncLimits();
                (i === 0 ? this.value : this.valueEnd).set(Number.isFinite(value) ? value : this.min());
            });
        });

        // Runs before the listeners on the inputs, so that a form never reads crossed values.
        const keepOrder = (event: Event) => this.keepRangeOrder(event.target as HTMLInputElement);
        this.element.addEventListener('input', keepOrder, true);

        const observer = new ResizeObserver(() => this.measure());
        effect((onCleanup) => {
            const track = this.track().nativeElement;
            observer.observe(track);
            onCleanup(() => observer.unobserve(track));
        });

        inject(DestroyRef).onDestroy(() => {
            this.element.removeEventListener('input', keepOrder, true);
            observer.disconnect();
            clearTimeout(this.releaseTimer);
        });
    }

    public get element(): HTMLElement {
        return this.el.nativeElement;
    }

    private get nativeInputs(): HTMLInputElement[] {
        return this.inputs().map((directive) => directive.nativeElement);
    }

    protected onPointerDown(event: PointerEvent): void {
        const inputs = this.nativeInputs;
        if (this.press || event.button !== 0 || !inputs.length) {
            return;
        }

        const index = this.closestHandle(event);
        const input = inputs[index];
        if (input.disabled) {
            return;
        }

        // Stops text selection, and the browser moving focus away from the input.
        event.preventDefault();
        try {
            this.element.setPointerCapture(event.pointerId);
        } catch {
            // The pointer is already gone, or the event is synthetic.
        }

        this.focusingByPointer = true;
        input.focus({ preventScroll: true });
        this.focusingByPointer = false;
        this.focusedIndex.set(null);

        clearTimeout(this.releaseTimer);
        this.pressedAt = performance.now();
        this.pressedIndex.set(index);
        this.press = {
            pointerId: event.pointerId,
            index,
            x: event.clientX,
            y: event.clientY,
            startValue: input.value,
            dragging: false,
        };

        // A finger may be about to scroll the page, so touch waits for a drag or a release.
        if (event.pointerType !== 'touch') {
            this.moveTo(event);
        }
    }

    protected onPointerMove(event: PointerEvent): void {
        const press = this.press;
        if (!press || press.pointerId !== event.pointerId) {
            return;
        }

        if (!press.dragging) {
            const dx = Math.abs(event.clientX - press.x);
            const dy = Math.abs(event.clientY - press.y);
            const [along, across] = this.vertical() ? [dy, dx] : [dx, dy];
            if (along < TOUCH_SLOP || along < across) {
                return;
            }

            press.dragging = true;
            this.dragging.set(true);
        }

        this.moveTo(event);
    }

    protected onPointerUp(event: PointerEvent): void {
        if (this.press?.pointerId !== event.pointerId) {
            return;
        }

        this.moveTo(event);
        this.release();
    }

    /** The browser took the pointer over, to scroll the page for instance. */
    protected onPointerCancel(event: PointerEvent): void {
        if (this.press?.pointerId === event.pointerId) {
            this.release();
        }
    }

    protected onFocusIn(event: FocusEvent): void {
        const index = this.nativeInputs.indexOf(event.target as HTMLInputElement);
        if (index >= 0 && !this.focusingByPointer) {
            this.focusedIndex.set(index);
        }
    }

    protected onFocusOut(): void {
        this.focusedIndex.set(null);
    }

    protected onKeyDown(event: KeyboardEvent): void {
        const index = this.nativeInputs.indexOf(event.target as HTMLInputElement);
        if (index >= 0 && event.key !== 'Tab') {
            this.focusedIndex.set(index);
        }
    }

    private release(): void {
        const press = this.press;
        if (!press) {
            return;
        }

        this.press = null;
        this.dragging.set(false);

        const input = this.nativeInputs[press.index];
        if (input && input.value !== press.startValue) {
            input.dispatchEvent(new Event('change', { bubbles: true }));
        }

        const remaining = PRESS_LINGER_MS - (performance.now() - this.pressedAt);
        this.releaseTimer = setTimeout(() => this.pressedIndex.set(null), Math.max(0, remaining));
    }

    /** The distance of the pointer from the start of the track. */
    private pointerOffset(event: PointerEvent): { offset: number; length: number } {
        const rect = this.track().nativeElement.getBoundingClientRect();
        if (this.vertical()) {
            return { offset: rect.bottom - event.clientY, length: rect.height };
        }

        const rtl = getComputedStyle(this.element).direction === 'rtl';
        return {
            offset: rtl ? rect.right - event.clientX : event.clientX - rect.left,
            length: rect.width,
        };
    }

    private closestHandle(event: PointerEvent): number {
        if (!this.range()) {
            return 0;
        }

        const { offset } = this.pointerOffset(event);
        const [first, second] = this.handles().map((handle) => handle.position);
        const toFirst = Math.abs(offset - first);
        const toSecond = Math.abs(offset - second);

        if (toFirst === toSecond) {
            return offset > first ? 1 : 0;
        }

        return toFirst < toSecond ? 0 : 1;
    }

    private moveTo(event: PointerEvent): void {
        const press = this.press;
        const input = press && this.nativeInputs[press.index];
        if (!input || input.disabled) {
            return;
        }

        const { offset, length } = this.pointerOffset(event);
        const inset = (this.stepFractions() ? STOP_INSET : HANDLE_WIDTH / 2) * this.unit();
        const usable = length - 2 * inset;
        if (usable <= 0) {
            return;
        }

        const fraction = Math.min(1, Math.max(0, (offset - inset) / usable));
        const previous = input.value;
        // The input itself rounds to the nearest step.
        input.value = String(this.min() + fraction * (this.max() - this.min()));
        this.keepRangeOrder(input);

        if (input.value !== previous) {
            input.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }

    private keepRangeOrder(input: HTMLInputElement): void {
        const [start, end] = this.nativeInputs;
        if (!end) {
            return;
        }

        if (input === start && start.valueAsNumber > end.valueAsNumber) {
            start.value = end.value;
        } else if (input === end && end.valueAsNumber < start.valueAsNumber) {
            end.value = start.value;
        }
    }

    private positionOf(fraction: number): number {
        const length = this.trackLength();
        // With stops, the handle lines up with them; at either end it reaches the edge.
        const onStop = this.stepFractions() !== null && fraction > 0 && fraction < 1;
        const inset = (onStop ? STOP_INSET : HANDLE_WIDTH / 2) * this.unit();

        return inset + fraction * Math.max(0, length - 2 * inset);
    }

    private percentOf(value: number): number {
        const range = this.max() - this.min();
        const percent = range === 0 ? 0 : ((value - this.min()) / range) * 100;

        return Math.min(100, Math.max(0, percent));
    }

    private measure(): void {
        const track = this.track().nativeElement;
        const fontSize = parseFloat(getComputedStyle(this.element).fontSize);

        this.unit.set(fontSize ? fontSize / 16 : 1);
        this.trackLength.set(this.vertical() ? track.offsetHeight : track.offsetWidth);
    }

    /**
     * Programmatic changes to a plain input (a `[value]` binding, `input.value = …`,
     * `stepUp()`…) fire no events, so the input's value setters are wrapped on the
     * instance and its attributes are observed. The sync is deferred to a microtask,
     * because a template binding sets the value while Angular renders, where writing
     * signals is not allowed.
     */
    private watchProgrammaticChanges(input: HTMLInputElement): () => void {
        const proto = HTMLInputElement.prototype;
        let active = true;
        let scheduled = false;
        const scheduleSync = () => {
            if (scheduled) {
                return;
            }

            scheduled = true;
            queueMicrotask(() => {
                scheduled = false;
                if (active) {
                    this.syncState();
                }
            });
        };
        const patched: (keyof HTMLInputElement)[] = ['value', 'valueAsNumber'];

        for (const key of patched) {
            const descriptor = Object.getOwnPropertyDescriptor(proto, key);
            if (!descriptor?.get || !descriptor.set) {
                continue;
            }

            Object.defineProperty(input, key, {
                configurable: true,
                enumerable: descriptor.enumerable,
                get() {
                    return descriptor.get!.call(this);
                },
                set: (value: unknown) => {
                    descriptor.set!.call(input, value);
                    scheduleSync();
                },
            });
        }

        const methods = ['stepUp', 'stepDown'] as const;
        for (const method of methods) {
            const original = proto[method];
            input[method] = (n?: number) => {
                original.call(input, n);
                scheduleSync();
            };
        }

        const observer = new MutationObserver(scheduleSync);
        observer.observe(input, {
            attributes: true,
            attributeFilter: ['value', 'min', 'max', 'step', 'disabled'],
        });

        return () => {
            active = false;
            observer.disconnect();
            for (const key of [...patched, ...methods]) {
                delete (input as unknown as Record<string, unknown>)[key];
            }
        };
    }

    private syncLimits(): void {
        const input = this.nativeInputs[0];
        if (!input) {
            return;
        }

        const read = (text: string, fallback: number) => {
            const value = text === '' ? fallback : Number(text);
            return Number.isFinite(value) ? value : fallback;
        };

        this.min.set(read(input.min, 0));
        this.max.set(read(input.max, 100));
        this.step.set(input.step === 'any' ? null : Math.abs(read(input.step, 1)) || 1);
    }

    private syncState(): void {
        const [start, end] = this.nativeInputs;
        if (!start) {
            return;
        }

        this.syncLimits();
        this.disabled.set(this.nativeInputs.every((input) => input.disabled));
        this.value.set(start.valueAsNumber);
        if (end) {
            this.valueEnd.set(end.valueAsNumber);
        }
    }
}
