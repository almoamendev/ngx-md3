import { Component, effect, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { FabSize, FabType, FloatingActionButton, IconButton, IconElement, MaterialIcon, SheetsService, SideSheetRef, TypeBody, TypeDisplay } from "@almoamendev/ngx-md3";
import { Playground } from '../../playground/playground';
import { Shiki } from '../../shiki/shiki';
import { FabsConfig } from './fabs-config/fabs-config';

import { bindConfig } from '../../../shared/bind-config';
@Component({
	selector: 'app-fabs',
	imports: [
		FloatingActionButton,
        IconButton,
        MaterialIcon,
        IconElement,
        Playground,
        Shiki,
        TypeBody,
        TypeDisplay,
	],
	templateUrl: './fabs.component.html',
	styleUrl: './fabs.component.scss',
})
export class FabsComponent implements OnDestroy {
    private configSheet: SideSheetRef<FabsConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public showIcon = signal<boolean>(true);
    public buttonSize = signal<FabSize>('small');
    public buttonType = signal<FabType>('tonal-primary');
    public isExtended = signal<boolean>(false);

    public apiImport: string = `// Component imports
import {
    FloatingActionButton,
    IconElement, // optional
    MaterialIcon, // optional
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputs
public buttonSize = input<FabSize>('small', {
	alias: 'button-size',
});
public buttonType = input<FabType>('tonal-primary', {
	alias: 'button-type',
});
public isExtended = input<boolean, unknown>(false, {
	alias: 'extended',
	transform: booleanAttribute,
});`;

    public apiTypes: string = `// Types
import { FabSize, FabType } from '@almoamendev/ngx-md3';

type FabSize = 'small' | 'medium' | 'large';
type FabType = 'tonal-primary' | 'tonal-secondary' | 'tonal-tertiary' | 'primary' | 'secondary' | 'tertiary';`;

    public apiUsage: string = `<!-- Component usage -->

<!-- md3-fab can be used on <button> or <a> -->
<button md3-fab>
    ...
</button>
<a href="" md3-fab>
    ...
</a>

<!-- using material icons -->
<button md3-fab button-size="small" button-type="tonal-primary" [extended]="false">
    <md3-icon md3-icon-element>edit</md3-icon>
</button>

<!-- using custom icon -->
<button md3-fab button-size="small" button-type="tonal-primary" [extended]="false">
    <your-custom-icon-element md3-icon-element></your-custom-icon-element>
</button>

<!-- extended Fab -->
<button md3-fab button-size="small" button-type="tonal-primary" extended>
	<md3-icon md3-icon-element>edit</md3-icon>
	Compose
</button>`;
    
    constructor(
        private sheetsService: SheetsService,
    ) {
		effect(() => {
			const showIcon = this.showIcon();
			if (!showIcon) {
        		this.configSheet?.componentInstance?.model.update((model) => ({ ...model, isExtended: true }));
			}
		});

		effect (() => {
			const isExtended = this.isExtended();
			if (!isExtended) {
        		this.configSheet?.componentInstance?.model.update((model) => ({ ...model, showIcon: true }));
			}
		});
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(FabsConfig, {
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
            isExtended: this.isExtended(),
        }, (value) => {
            this.showIcon.set(value.showIcon);
            this.buttonSize.set(value.buttonSize);
            this.buttonType.set(value.buttonType);
            this.isExtended.set(value.isExtended);
        }, this.injector);
    }
}
