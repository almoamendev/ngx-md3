import { Component, computed, effect, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { IconButton, IconElement, InputElement, MaterialIcon, SheetsService, SideSheetRef, Slider, SliderSize, TypeBody, TypeDisplay } from '@almoamendev/ngx-md3';
import { Playground } from '../playground/playground';
import { Shiki } from '../shiki/shiki';
import { SliderConfig, SliderValueFormat } from './slider-config/slider-config';

import { bindConfig } from '../../shared/bind-config';
@Component({
    selector: 'app-sliders',
    imports: [
        Slider,
        InputElement,
        MaterialIcon,
        IconElement,
        IconButton,
        Playground,
        Shiki,
        TypeBody,
        TypeDisplay,
    ],
    templateUrl: './sliders.component.html',
    styleUrl: './sliders.component.scss',
})
export class SlidersComponent implements OnDestroy {
    private configSheet: SideSheetRef<SliderConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public showIcon = signal<boolean>(false);
    public sliderSize = signal<SliderSize>('x-small');
    public showValueLabel = signal<boolean>(false);
    public disable = signal<boolean>(false);
    public valueFormat = signal<SliderValueFormat>('none');

    private readonly formatters: Record<SliderValueFormat, (value: number) => string> = {
        none: (value) => String(value),
        percent: (value) => `${value}%`,
        celsius: (value) => `${value} °C`,
    };
    public valueFormatter = computed(() => this.formatters[this.valueFormat()]);

    public apiImport: string = `// Component imports
import {
    Slider,
    InputElement,
    MaterialIcon, // optional
    IconElement, // optional
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputspublic sliderSize = input<SliderSize>('x-small', {
    alias: 'slider-size',
});
public showValueLabel = input<boolean, unknown>(false, {
    alias: 'show-value-label',
    transform: booleanAttribute,
});
public valueFormatter = input<(value: number) => string>((v) => String(v), {
    alias: 'value-formatter',
});`;

    public apiFormatter: string = `// Value formatter examples (component class)
public percent = (value: number): string => \`\${value}%\`;
public celsius = (value: number): string => \`\${value} °C\`;
public price = (value: number): string => \`$\${value}\`;

// Locale-aware formatting (optional)
private currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
public money = (value: number): string => this.currency.format(value);`;

    public apiTypes: string = `// Types
import { SliderSize } from '@almoamendev/ngx-md3';

type SliderSize = 'x-small' | 'small' | 'medium' | 'large' | 'x-large';`;

    public apiUsage: string = `<!-- Component usage -->

<!-- regular slider input -->
<md3-slider [show-value-label]="true" slider-size="x-small">
    <input type="range" min="0" max="100" step="1" md3-input-element>
</md3-slider>

<!-- adding material icons -->
<md3-slider [show-value-label]="true" slider-size="medium">
    <!-- only visible when slider size is medium or larger -->
    <md3-icon md3-icon-element>volume_up</md3-icon>
    <input type="range" min="0" max="100" step="1" md3-input-element>
</md3-slider>

<!-- adding custom icon -->
<md3-slider [show-value-label]="true" slider-size="medium">
    <!-- only visible when slider size is medium or larger -->
    <your-custom-icon-element md3-icon-element></your-custom-icon-element>
    <input type="range" min="0" max="100" step="1" md3-input-element>
</md3-slider>

<!-- custom value label (prefix / suffix) -->
<md3-slider show-value-label [value-formatter]="percent">
    <input type="range" min="0" max="100" step="1" md3-input-element>
</md3-slider>

<!-- slider bound to a signal form field:
     protected model = signal({ volume: 40 });
     protected settings = form(this.model, (path) => {
         min(path.volume, 0);
         max(path.volume, 100);
     }); -->
<md3-slider [show-value-label]="true" slider-size="x-small">
    <input type="range" step="1" md3-input-element [formField]="settings.volume">
</md3-slider>`;
    
    constructor(
        private sheetsService: SheetsService,
    ) {
        // The small sizes have no room for an icon.
        effect(() => {
            if (this.sliderSize() === 'x-small' || this.sliderSize() === 'small') {
                this.configSheet?.componentInstance?.model.update((model) => ({ ...model, showIcon: false }));
            }
        });    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(SliderConfig, {
            // data: { title: 'First sheet' },
            side: 'end',
            type: 'default',
            inset: true,
            closeExisting: true,
            bindDataToInputs: true,
        });
        this.configOpen.set(true);

        this.registerConfigEvents();

        this.configSheet.afterClosed().subscribe((_) => {
            this.configBinding?.destroy();
            this.configSheet = undefined;
            this.configOpen.set(false);
        });
    }

    ngOnDestroy(): void {
        this.configSheet?.close();
    }

    private registerConfigEvents() {
        const config = this.configSheet?.componentInstance;
        if (!config) {
            return;
        }

        this.configBinding = bindConfig(config.model, {
            sliderSize: this.sliderSize(),
            showValueLabel: this.showValueLabel(),
            showIcon: this.showIcon(),
            valueFormat: this.valueFormat(),
            disable: this.disable(),
        }, (value) => {
            this.sliderSize.set(value.sliderSize);
            this.showValueLabel.set(value.showValueLabel);
            this.showIcon.set(value.showIcon);
            this.valueFormat.set(value.valueFormat);
            this.disable.set(value.disable);
        }, this.injector);
    }
}
