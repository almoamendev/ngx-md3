import { Component, effect, OnDestroy, signal } from '@angular/core';
import { CircularProgressIndicator, IconButton, IconElement, LinearProgressIndicator, MaterialIcon, SheetsService, SideSheetRef, TypeBody, TypeDisplay } from "@almoamendev/ngx-md3";
import { Playground } from '../../playground/playground';
import { Shiki } from '../../shiki/shiki';
import { ProgressConfig } from './progress-config/progress-config';

@Component({
    selector: 'app-progress-indicators',
    imports: [
        CircularProgressIndicator,
        LinearProgressIndicator,
        IconButton,
        MaterialIcon,
        IconElement,
        Playground,
        Shiki,
        TypeBody,
        TypeDisplay,
    ],
    templateUrl: './progress-indicators.component.html',
    styleUrl: './progress-indicators.component.scss',
})
export class ProgressIndicatorsComponent implements OnDestroy {
    private configSheet: SideSheetRef<ProgressConfig> | undefined;
    public configOpen = signal(false);

    public indeterminate = signal<boolean>(false);
    public wavy = signal<boolean>(false);
    public thickness = signal<4 | 8>(4);
    public progress = signal<number>(0);
    public color = signal<'primary' | 'secondary' | 'tertiary'>('primary');

    public apiImport: string = `// Component imports
import {
    CircularProgressIndicator, // circular
    LinearProgressIndicator, // linear
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputs
public indeterminate = input<boolean, unknown>(false, {
    transform: booleanAttribute
});
public wavy = input<boolean, unknown>(false, { // linear only
    transform: booleanAttribute
});
public thickness = input<4 | 8>(4);
public progress = input<number>(0);
public color = input<'primary' | 'secondary' | 'tertiary'>('primary');`;

    public apiUsage: string = `<!-- Component usage -->

<!-- circular progress indicator -->
<md3-circular-progress-indicator [indeterminate]="false" [thickness]="4" [progress]="0" [color]="'primary'"></md3-circular-progress-indicator>

<!-- linear progress indicator -->
<md3-linear-progress-indicator [indeterminate]="false" [wavy]="false" [thickness]="4" [progress]="0" [color]="'primary'"></md3-linear-progress-indicator>`;
    
    constructor(
        private sheetsService: SheetsService,
    ) {
        effect(() => {
            if (this.indeterminate()) {
                this.configSheet?.componentInstance?.progress.disable();
            } else {
                this.configSheet?.componentInstance?.progress.enable();
            }
        });
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(ProgressConfig, {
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
            this.configSheet = undefined;
            this.configOpen.set(false);
        });
    }

    ngOnDestroy(): void {
        this.configSheet?.close();
    }

    private registerConfigEvents() {
        this.configSheet?.componentInstance?.indeterminate.setValue(this.indeterminate());
        this.configSheet?.componentInstance?.indeterminate.registerOnChange(() => {
            this.indeterminate.set(this.configSheet?.componentInstance?.indeterminate.value);
        });

        this.configSheet?.componentInstance?.wavy.setValue(this.wavy());
        this.configSheet?.componentInstance?.wavy.registerOnChange(() => {
            this.wavy.set(this.configSheet?.componentInstance?.wavy.value);
        });

        this.configSheet?.componentInstance?.thickness.setValue(this.thickness().toString());
        this.configSheet?.componentInstance?.thickness.registerOnChange(() => {
            this.thickness.set(Number(this.configSheet?.componentInstance?.thickness.value) as 4 | 8);
        });

        this.configSheet?.componentInstance?.color.setValue(this.color().toString());
        this.configSheet?.componentInstance?.color.registerOnChange(() => {
            this.color.set(this.configSheet?.componentInstance?.color.value);
        });

        this.configSheet?.componentInstance?.progress.setValue(this.progress());
        this.configSheet?.componentInstance?.progress.registerOnChange(() => {
            this.progress.set(this.configSheet?.componentInstance?.progress.value);
        });
    }
}
