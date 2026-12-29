import { Component, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SheetsService, SideSheetRef, TypeBody, TypeDisplay } from '@almoamendev/ngx-md3';
import { Playground } from '../../playground/playground';
import { Shiki } from '../../shiki/shiki';
import { RadioConfig } from './radio-config/radio-config';

import { bindConfig } from '../../../shared/bind-config';
@Component({
    selector: 'app-radio-buttons',
    imports: [
        RadioButton,
        InputElement,
        IconButton,
        MaterialIcon,
        IconElement,
        Playground,
        Shiki,
        TypeBody,
        TypeDisplay,
    ],
    templateUrl: './radio-buttons.component.html',
    styleUrl: './radio-buttons.component.scss',
})
export class RadioButtonsComponent implements OnDestroy {
    private configSheet: SideSheetRef<RadioConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public disableStateLayer = signal<boolean>(false);
    public disable = signal<boolean>(false);
    public setError = signal<boolean>(false);

    public apiImport: string = `// Component imports
import {
    RadioButton,
    InputElement,
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputspublic disableStateLayer = input<boolean, unknown>(false, {
    alias: 'disable-state-layer',
    transform: booleanAttribute
});`;

    public apiUsage: string = `<!-- Component usage -->

<!-- regular radio button input -->
<md3-radio-button [disable-state-layer]="false">
    <input type="radio" md3-input-element>
</md3-radio-button>

<!-- radio input bound to a signal form field:
     protected model = signal({ contact: 'email' });
     protected settings = form(this.model); -->
<md3-radio-button [disable-state-layer]="false">
    <input type="radio" value="email" md3-input-element [formField]="settings.contact">
</md3-radio-button>`;
    
    constructor(
        private sheetsService: SheetsService,
    ) {
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(RadioConfig, {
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
            disableStateLayer: this.disableStateLayer(),
            disable: this.disable(),
            setError: this.setError(),
        }, (value) => {
            this.disableStateLayer.set(value.disableStateLayer);
            this.disable.set(value.disable);
            this.setError.set(value.setError);
        }, this.injector);
    }
}

