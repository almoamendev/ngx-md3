import { Component, effect, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { ChipAvatar, Chips, ChipStyle, ChipType, IconButton, IconElement, InputElement, MaterialIcon, SheetsService, SideSheetRef, TypeBody, TypeDisplay } from '@almoamendev/ngx-md3';
import { Playground } from '../playground/playground';
import { Shiki } from '../shiki/shiki';
import { ChipsConfig } from './chips-config/chips-config';

import { bindConfig } from '../../shared/bind-config';
@Component({
    selector: 'app-chips',
    imports: [
        Chips,
        ChipAvatar,
        IconElement,
        InputElement,
        MaterialIcon,
        IconButton,
        Playground,
        Shiki,
        TypeBody,
        TypeDisplay,
    ],
    templateUrl: './chips.component.html',
    styleUrl: './chips.component.scss',
})
export class ChipsComponent implements OnDestroy {
    private configSheet: SideSheetRef<ChipsConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public chipType = signal<ChipType>('assist');
    public chipStyle = signal<ChipStyle>('default');
    public disabled = signal<boolean>(false);
    public leadingIcon = signal<boolean>(false);
    public trailingIcon = signal<boolean>(false);
    public avatar = signal<boolean>(false);

    public apiImport: string = `// Component imports
import {
    Chips,
    ChipAvatar, // optional
    IconElement, // optional
    InputElement, // optional
    MaterialIcon, // optional
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputs & outputs
public trailingFunction = output<void>({
    alias: 'on-trailing',
});
public chipType = input<ChipType>('assist', {
    alias: 'chip-type',
});
public chipStyle = input<ChipStyle>('default', {
    alias: 'chip-style',
});`;

    public apiTypes: string = `// Types
import { ChipType, ChipStyle } from '@almoamendev/ngx-md3';

type ChipType = 'assist' | 'filter' | 'input' | 'suggestion';
type ChipStyle = 'default' | 'surface' | 'elevated';`;

    public apiUsage: string = `<!-- Component usage -->

<!-- md3-chip can be used on <button>, <a>, <label> -->
<button md3-chip>...</button>
<a md3-chip>...</a>
<label md3-chip>...</label>

<!-- assist chips -->
<button md3-chip chip-type="assist" chip-style="default">
    <!-- optional icon -->
    <md3-icon md3-icon-element="leading">local_taxi</md3-icon>
    <span>Assist chip</span>
</button>
<button md3-chip chip-type="assist" chip-style="default">
    <!-- custom icon: 18dp -->
    <your-custom-icon-element md3-icon-element="leading"></your-custom-icon-element>
    <span>Assist chip</span>
</button>

<!-- filter chips -->
<label md3-chip chip-type="filter" chip-style="default" on-trailing="trailingFun()">
    <!-- checkbox or radio input to control selection -->
    <input type="checkbox" md3-input-element>
    <span>Filter chip</span>
    <!-- optional -->
    <md3-icon md3-icon-element="trailing">arrow_drop_down</md3-icon>
</label>
<label md3-chip chip-type="filter" chip-style="default" on-trailing="trailingFun()">
    <!-- checkbox or radio input to control selection -->
    <input type="checkbox" md3-input-element>
    <span>Filter chip</span>
    <!-- custom icon: 18dp -->
    <your-custom-icon-element md3-icon-element="trailing"></your-custom-icon-element>
</label>

<!-- input chips -->
<button md3-chip chip-type="input" chip-style="default" on-trailing="trailingFun()">
    <!-- optional icon or avatar -->
    <md3-icon md3-icon-element="leading">image</md3-icon>
    <!-- avatar size: 24dp -->
    <your-avatar-element md3-chip-avatar>person</your-avatar-element>
    <span>Input chip</span>
    <!-- optional trailing icon. default to x -->
    <md3-icon md3-icon-element="trailing">close</md3-icon>
</button>

<!-- suggestion chips -->
<button md3-chip chip-type="suggestion" chip-style="default">
    <span>Suggestion chip</span>
</button>`;
    
    constructor(
        private sheetsService: SheetsService,
    ) {
        effect(() => {
            this.filterIcons();
        });

        effect(() => {
            if (this.leadingIcon()) {
                this.configSheet?.componentInstance?.model.update((model) => ({ ...model, avatar: false }));
            }
        });
        
        effect(() => {
            if (this.avatar()) {
                this.configSheet?.componentInstance?.model.update((model) => ({ ...model, leadingIcon: false }));
            }
        });
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(ChipsConfig, {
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
            chipType: this.chipType(),
            chipStyle: this.chipStyle(),
            disabled: this.disabled(),
            leadingIcon: this.leadingIcon(),
            trailingIcon: this.trailingIcon(),
            avatar: this.avatar(),
        }, (value) => {
            this.chipType.set(value.chipType);
            this.chipStyle.set(value.chipStyle);
            this.disabled.set(value.disabled);
            this.leadingIcon.set(value.leadingIcon);
            this.trailingIcon.set(value.trailingIcon);
            this.avatar.set(value.avatar);
        }, this.injector);

        this.filterIcons();

    }

    /** Resets the icon options to the defaults of the chip type. The sheet disables the rest. */
    private filterIcons() {
        const type = this.chipType();
        this.configSheet?.componentInstance?.model.update((model) => ({
            ...model,
            leadingIcon: type === 'assist' || type === 'input',
            trailingIcon: type === 'input',
            avatar: false,
        }));
    }
}

