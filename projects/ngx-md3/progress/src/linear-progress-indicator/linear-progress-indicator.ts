import { booleanAttribute, Component, computed, effect, ElementRef, input } from '@angular/core';
import { wavePath } from './wave';

@Component({
    selector: 'md3-linear-progress-indicator',
    imports: [],
    templateUrl: './linear-progress-indicator.html',
    styleUrl: './linear-progress-indicator.scss',
    host: {
        role: 'progressbar',
        'aria-valuemin': '0',
        'aria-valuemax': '100',
        '[attr.aria-valuenow]': 'indeterminate() ? null : progressValue()',
    },
})
export class LinearProgressIndicator {
    public indeterminate = input<boolean, unknown>(false, {
        transform: booleanAttribute
    });
    public wavy = input<boolean, unknown>(false, {
        transform: booleanAttribute
    });
    public thickness = input<4 | 8>(4);
    public progress = input<number>(0);
    public color = input<'primary' | 'secondary' | 'tertiary'>('primary');

    public progressValue = computed(() => {
        const progress = this.progress();
        if (progress < 0) {
            return 0;
        }

        if (progress > 100) {
            return 100;
        }

        return progress;
    });

    /** The wave flattens near the start and the end of determinate progress. */
    protected flat = computed(() => this.progressValue() <= 10 || this.progressValue() >= 95);

    protected determinateWave = computed(() => wavePath(40, this.flat() ? 0 : 3));
    protected indeterminateWave = wavePath(40, 3);

    constructor(private el: ElementRef) {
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
}
