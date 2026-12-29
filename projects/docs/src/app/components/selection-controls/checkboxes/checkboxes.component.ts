import { Component, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { Checkbox, IconButton, IconElement, InputElement, MaterialIcon, SheetsService, SideSheetRef, TypeBody, TypeDisplay } from '@almoamendev/ngx-md3';
import { Playground } from '../../playground/playground';
import { Shiki } from '../../shiki/shiki';
import { CheckboxConfig } from './checkbox-config/checkbox-config';

import { bindConfig } from '../../../shared/bind-config';
@Component({
    selector: 'app-checkboxes',
    imports: [
        Checkbox,
        InputElement,
        IconButton,
        MaterialIcon,
        IconElement,
        Playground,
        Shiki,
        TypeBody,
        TypeDisplay,
    ],
    templateUrl: './checkboxes.component.html',
    styleUrl: './checkboxes.component.scss',
})
export class CheckboxesComponent implements OnDestroy {
    private configSheet: SideSheetRef<CheckboxConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public disableStateLayer = signal<boolean>(false);
    public disable = signal<boolean>(false);
    public setError = signal<boolean>(false);

    public apiImport: string = `// Component imports
import {
    Checkbox,
    InputElement,
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputspublic disableStateLayer = input<boolean, unknown>(false, {
    alias: 'disable-state-layer',
    transform: booleanAttribute
});`;

    public apiUsage: string = `<!-- Component usage -->

<!-- regular checkbox input -->
<md3-checkbox [disable-state-layer]="false">
    <input type="checkbox" md3-input-element>
</md3-checkbox>

<!-- checkbox bound to a signal form field:
     protected model = signal({ accepted: false });
     protected settings = form(this.model); -->
<md3-checkbox [disable-state-layer]="false">
    <input type="checkbox" md3-input-element [formField]="settings.accepted">
</md3-checkbox>`;
    
    constructor(
        private sheetsService: SheetsService,
    ) {
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(CheckboxConfig, {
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
