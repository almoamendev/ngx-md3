import { Component, computed, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { Button, ButtonGroup, ButtonGroupSelection, ButtonGroupType, ButtonSize, Divider, IconButton, IconElement, MaterialIcon, SheetsService, SideSheetRef, TypeBody, TypeDisplay } from '@almoamendev/ngx-md3';
import { ButtonGroupConfig } from './button-group-config/button-group-config';
import { Playground } from '../../playground/playground';
import { Shiki } from '../../shiki/shiki';
import { RouterLink } from "@angular/router";

import { bindConfig } from '../../../shared/bind-config';
@Component({
    selector: 'app-button-groups',
    imports: [
        Button,
        IconButton,
        MaterialIcon,
        IconElement,
        ButtonGroup,
        Divider,
        Playground,
        Shiki,
        TypeBody,
        TypeDisplay,
        RouterLink,
    ],
    templateUrl: './button-groups.component.html',
    styleUrl: './button-groups.component.scss',
})
export class ButtonGroupsComponent implements OnDestroy {
    private configSheet: SideSheetRef<ButtonGroupConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public buttonSize = signal<ButtonSize>('small');
    public groupType = signal<ButtonGroupType>('standard');
    public selection = signal<ButtonGroupSelection>('none');
    public manualToggle = computed<boolean | null>(() => this.selection() == 'manual' ? false : null);

    public apiImport: string = `// Component imports
import {
    ButtonGroup,
    Button, // optional
    IconButton, // optional
    MaterialIcon, // optional
    IconElement, // optional
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputs
public buttonSize: InputSignal<ButtonSize> = input<ButtonSize>('small', {
    alias: 'button-size',
});
public groupType: InputSignal<ButtonGroupType> = input<ButtonGroupType>('standard', {
    alias: 'group-type',
});
public groupSelection: InputSignal<ButtonGroupSelection> = input<ButtonGroupSelection>('none', {
    alias: 'selection',
});`;

    public apiTypes: string = `// Types
import { ButtonSize, ButtonGroupType, ButtonGroupSelection } from '@almoamendev/ngx-md3';

type ButtonSize = 'x-small' | 'small' | 'medium' | 'large' | 'x-large';
type ButtonGroupType = 'standard' | 'connected';
type ButtonGroupSelection = 'none' | 'single' | 'multiple' | 'manual';`;

    public apiUsage: string = `<!-- Component usage -->
<md3-button-group button-size="small" group-type="standard" selection="none">
    <!-- button -->
    <button md3-button>
        <md3-icon md3-icon-element="leading">bluetooth</md3-icon>
        Bluetooth
    </button>
    .
    .
    .
    <!-- icon button -->
    <button md3-icon-button>
        <md3-icon md3-icon-element>alarm</md3-icon>
    </button>
    .
    .
    .
</md3-button-group>`;

    public apiManualUsage: string = `<!-- Manual selection: every button controls its own state -->
<md3-button-group selection="manual">
    <!-- toggle button, starts unselected -->
    <button md3-button [selected]="false">
        <md3-icon md3-icon-element="leading">bluetooth</md3-icon>
        Bluetooth
    </button>

    <!-- toggle button bound to the host component state -->
    <button md3-icon-button [(selected)]="isAlarmOn">
        <md3-icon md3-icon-element>alarm</md3-icon>
    </button>

    <!-- regular button, no selection at all -->
    <button md3-icon-button>
        <md3-icon md3-icon-element>link</md3-icon>
    </button>
</md3-button-group>`;

    constructor(
        private sheetsService: SheetsService,
    ) {
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(ButtonGroupConfig, {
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
            buttonSize: this.buttonSize(),
            isConntected: this.groupType() == 'connected',
            selectionType: this.selection(),
        }, (value) => {
            this.buttonSize.set(value.buttonSize);
            this.groupType.set(value.isConntected ? 'connected' : 'standard');
            this.selection.set(value.selectionType);
        }, this.injector);
    }
}
