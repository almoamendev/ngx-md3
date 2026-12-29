import { Component, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { IconButton, IconElement, LoadingIndicator, MaterialIcon, SheetsService, SideSheetRef, TypeBody, TypeDisplay } from "@almoamendev/ngx-md3";
import { Playground } from '../../playground/playground';
import { Shiki } from '../../shiki/shiki';
import { LoadingConfig } from './loading-config/loading-config';

import { bindConfig } from '../../../shared/bind-config';
@Component({
    selector: 'app-loading-indicators',
    imports: [
        LoadingIndicator,
        IconButton,
        MaterialIcon,
        IconElement,
        Playground,
        Shiki,
        TypeBody,
        TypeDisplay,
    ],
    templateUrl: './loading-indicators.component.html',
    styleUrl: './loading-indicators.component.scss',
})
export class LoadingIndicatorsComponent implements OnDestroy {
    private configSheet: SideSheetRef<LoadingConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public contained = signal<boolean>(false);
    public size = signal<number>(48);
    public color = signal<'primary' | 'secondary' | 'tertiary'>('primary');

    public apiImport: string = `// Component imports
import {
    LoadingIndicator,
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputs
public contained = input<boolean, unknown>(false, {
    transform: booleanAttribute
});
public size = input<number>(48);
public color = input<'primary' | 'secondary' | 'tertiary'>('primary');`;

    public apiUsage: string = `<!-- Component usage -->

<md3-loading-indicator [contained]="true" [size]="48" [color]="'primary'"></md3-loading-indicator>`;
    
    constructor(
        private sheetsService: SheetsService,
    ) {
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(LoadingConfig, {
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
            contained: this.contained(),
            size: this.size(),
            color: this.color(),
        }, (value) => {
            this.contained.set(value.contained);
            this.size.set(value.size);
            this.color.set(value.color);
        }, this.injector);
    }
}
