import { Component, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { Button, ButtonSize, ButtonType, IconButton, IconElement, MaterialIcon, SheetsService, SideSheetRef, TypeBody, TypeDisplay } from '@almoamendev/ngx-md3';
import { Playground } from '../../playground/playground';
import { Shiki } from '../../shiki/shiki';
import { ButtonConfig } from './button-config/button-config';

import { bindConfig } from '../../../shared/bind-config';
@Component({
    selector: 'app-buttons',
    imports: [
        Button,
        IconButton,
        MaterialIcon,
        IconElement,
        Playground,
        Shiki,
        TypeBody,
        TypeDisplay,
    ],
    templateUrl: './buttons.component.html',
    styleUrl: './buttons.component.scss',
})
export class ButtonsComponent implements OnDestroy {
    private configSheet: SideSheetRef<ButtonConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public showIcon = signal<boolean>(true);
    public buttonSize = signal<ButtonSize>('small');
    public buttonType = signal<ButtonType>('filled');
    public isSquared = signal<boolean>(false);
    public isSelected = signal<boolean | null>(null);

    public apiImport: string = `// Component imports
import {
    Button,
    MaterialIcon, // optional
    IconElement, // optional
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputs
public buttonSize = input<ButtonSize>('small', {
    alias: 'button-size',
});
public buttonType = input<ButtonType>('filled', {
    alias: 'button-type',
});
public isSquared = input<boolean, unknown>(false, {
    alias: 'button-squared',
    transform: booleanAttribute,
});
public isSelected = model<boolean | null>(null, {
    alias: 'selected',
});`;

    public apiTypes: string = `// Types
import { ButtonSize, ButtonType } from '@almoamendev/ngx-md3';

type ButtonSize = 'x-small' | 'small' | 'medium' | 'large' | 'x-large';
type ButtonType = 'elevated' | 'filled' | 'tonal' | 'outlined' | 'text';`;

    public apiUsage: string = `<!-- Component usage -->

<!-- md3-button can be used on <button> or <a> -->
<button md3-button>
    ...
</button>
<a href="" md3-button>
    ...
</a>

<!-- no icon -->
<button md3-button button-size="small" button-type="filled" [button-squared]="false" [selected]="null">
    Bluetooth
</button>

<!-- Icon position can be leading or trailing -->
<button md3-button button-size="small" button-type="filled" button-squared [selected]="null">
    <md3-icon md3-icon-element="trailing">bluetooth</md3-icon> <!-- trailing icon -->
    Bluetooth
</button>

<!-- using material icons -->
<button md3-button button-size="small" button-type="filled" button-squared [selected]="null">
    <md3-icon md3-icon-element="leading">bluetooth</md3-icon>
    Bluetooth
</button>

<!-- using custom icon -->
<button md3-button button-size="small" button-type="filled" [button-squared]="true" [selected]="null">
    <your-custom-icon-element md3-icon-element="leading"></your-custom-icon-element>
    Bluetooth
</button>`;
    
    constructor(
        private sheetsService: SheetsService,
    ) {
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(ButtonConfig, {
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
            showIcon: this.showIcon(),
            buttonSize: this.buttonSize(),
            buttonType: this.buttonType(),
            isSquared: this.isSquared(),
            isSelected: this.isSelected() === null ? 'none' : 'toggle',
        }, (value) => {
            this.showIcon.set(value.showIcon);
            this.buttonSize.set(value.buttonSize);
            this.buttonType.set(value.buttonType);
            this.isSquared.set(value.isSquared);
            const selection = value.isSelected;
            this.isSelected.set(selection == 'none' ? null : false);
        }, this.injector);
    }
}
