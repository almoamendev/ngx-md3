import { Component, effect, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { IconButton, IconElement, InputElement, MaterialIcon, SheetsService, SideSheetRef, Switch, TypeBody, TypeDisplay } from '@almoamendev/ngx-md3';
import { Playground } from '../../playground/playground';
import { Shiki } from '../../shiki/shiki';
import { SwitchConfig } from './switch-config/switch-config';

import { bindConfig } from '../../../shared/bind-config';
@Component({
    selector: 'app-switches',
    imports: [
        Switch,
        InputElement,
        IconButton,
        MaterialIcon,
        IconElement,
        Playground,
        Shiki,
        TypeBody,
        TypeDisplay,
    ],
    templateUrl: './switches.component.html',
    styleUrl: './switches.component.scss',
})
export class SwitchesComponent implements OnDestroy {
    private configSheet: SideSheetRef<SwitchConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public disableStateLayer = signal<boolean>(false);
    public disable = signal<boolean>(false);
    public singleIcon = signal<boolean>(false);
    public unselectedIcon = signal<boolean>(false);
    public selectedIcon = signal<boolean>(false);

    public apiImport: string = `// Component imports
import {
    Switch,
    InputElement,
    IconElement, // optional
    MaterialIcon, // optional
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputspublic disableStateLayer = input<boolean, unknown>(false, {
    alias: 'disable-state-layer',
    transform: booleanAttribute
});`;

    public apiUsage: string = `<!-- Component usage -->

<!-- regular switch input -->
<md3-switch [disable-state-layer]="false">
    <input type="checkbox" md3-input-element>
</md3-switch>

<!-- switch input with icon -->
<md3-switch [disable-state-layer]="false">
    <input type="checkbox" md3-input-element>
    <md3-icon md3-icon-element>volume_up</md3-icon> <!-- optional -->
</md3-switch>
<!-- custom icon -->
<md3-switch [disable-state-layer]="false">
    <input type="checkbox" md3-input-element>
    <your-custom-icon-element md3-icon-element></your-custom-icon-element> <!-- optional -->
</md3-switch>

<!-- switch input with unselected and selected icons -->
<md3-switch [disable-state-layer]="false">
    <input type="checkbox" md3-input-element>
    <md3-icon md3-icon-element="unselected">close</md3-icon> <!-- optional -->
    <md3-icon md3-icon-element="selected">check</md3-icon> <!-- optional -->
</md3-switch>
<!-- custom icons -->
<md3-switch [disable-state-layer]="false">
    <input type="checkbox" md3-input-element>
    <your-custom-icon-element md3-icon-element="unselected"></your-custom-icon-element> <!-- optional -->
    <your-custom-icon-element md3-icon-element="selected"></your-custom-icon-element> <!-- optional -->
</md3-switch>

<!-- switch bound to a signal form field:
     protected model = signal({ notifications: false });
     protected settings = form(this.model); -->
<md3-switch [disable-state-layer]="false">
    <input type="checkbox" md3-input-element [formField]="settings.notifications">
</md3-switch>`;
    
    constructor(
        private sheetsService: SheetsService,
    ) {
        effect(() => {
            if (this.singleIcon()) {
                this.configSheet?.componentInstance?.model.update((model) => ({ ...model, unselectedIcon: false, selectedIcon: false }));
            }
        });

        effect(() => {
            if (this.unselectedIcon() || this.selectedIcon()) {
                this.configSheet?.componentInstance?.model.update((model) => ({ ...model, singleIcon: false }));
            }
        });
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(SwitchConfig, {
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
            singleIcon: this.singleIcon(),
            unselectedIcon: this.unselectedIcon(),
            selectedIcon: this.selectedIcon(),
        }, (value) => {
            this.disableStateLayer.set(value.disableStateLayer);
            this.disable.set(value.disable);
            this.singleIcon.set(value.singleIcon);
            this.unselectedIcon.set(value.unselectedIcon);
            this.selectedIcon.set(value.selectedIcon);
        }, this.injector);
    }
}
