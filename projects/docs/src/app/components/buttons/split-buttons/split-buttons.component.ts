import { Component, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, ButtonSize, Divider, IconButton, IconElement, MaterialIcon, MenuService, SheetsService, SideSheetRef, SplitButton, SplitButtonType, TypeBody, TypeDisplay } from '@almoamendev/ngx-md3';
import { SmapleMenu } from '../../menus/smaple-menu/smaple-menu';
import { Playground } from '../../playground/playground';
import { Shiki } from '../../shiki/shiki';
import { SplitButtonConfig } from './split-button-config/split-button-config';

import { bindConfig } from '../../../shared/bind-config';
@Component({
    selector: 'app-split-buttons',
    imports: [
        SplitButton,
        Button,
        IconButton,
        MaterialIcon,
        IconElement,
        Playground,
        Divider,
        Shiki,
        TypeBody,
        TypeDisplay,
        RouterLink,
    ],
    templateUrl: './split-buttons.component.html',
    styleUrl: './split-buttons.component.scss',
})
export class SplitButtonsComponent implements OnDestroy {
    private configSheet: SideSheetRef<SplitButtonConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public primaryButton = signal<'icon' | 'button'>('icon');
    public buttonSize = signal<ButtonSize>('small');
    public buttonType = signal<SplitButtonType>('filled');
    public flipTrailingIcon = signal<boolean>(true);

    public apiImport: string = `// Component imports
import {
    SplitButton,
    IconButton,
    IconElement,
    Button, // optional
    MaterialIcon, // optional
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputs
public buttonSize = input<ButtonSize>('small', {
    alias: 'button-size',
});
public buttonType = input<SplitButtonType>('filled', {
    alias: 'button-type',
});

public flipTrailingIcon = input<boolean, unknown>(true, {
    alias: 'flip-trailing-icon',
    transform: booleanAttribute,
});`;

    public apiTypes: string = `// Types
import { ButtonSize, SplitButtonType } from '@almoamendev/ngx-md3';

type ButtonSize = 'x-small' | 'small' | 'medium' | 'large' | 'x-large';
type SplitButtonType = 'elevated' | 'filled' | 'tonal' | 'outlined';`;

    public apiUsage: string = `<!-- Component usage -->

<!-- split button with main action: icon button -->
<md3-split-button button-size="small" button-type="filled" [flip-trailing-icon]="true">
    <!-- main action must have md3-main-action attribute -->
    <button md3-icon-button md3-main-action>...</button>
    <button md3-icon-button>...</button>
</md3-split-button>

<!-- split button with main action: button -->
<md3-split-button button-size="small" button-type="filled" [flip-trailing-icon]="true">
    <!-- main action must have md3-main-action attribute -->
    <button md3-button md3-main-action>...</button>
    <button md3-icon-button>...</button>
</md3-split-button>`;
    
    constructor(
        private menuService: MenuService,
        private sheetsService: SheetsService,
    ) {}

    public openMenu(
        event: MouseEvent,
    ) {
        this.menuService.open(SmapleMenu, {
            data: {
                simple: true,
            },
            bindDataToInputs: true,
            xPosition: 'end',
            yPosition: 'below',
            origin: event,
        });
    }
    
    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(SplitButtonConfig, {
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
            primaryButton: this.primaryButton(),
            buttonSize: this.buttonSize(),
            buttonType: this.buttonType(),
            flipTrailingIcon: this.flipTrailingIcon(),
        }, (value) => {
            this.primaryButton.set(value.primaryButton);
            this.buttonSize.set(value.buttonSize);
            this.buttonType.set(value.buttonType);
            this.flipTrailingIcon.set(value.flipTrailingIcon);
        }, this.injector);
    }
}
