import { Component, signal, computed } from '@angular/core';
import { FormField, disabled, form, max, min } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, Slider, StateComponent, Switch, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-progress-config',
    imports: [
        FormField,
        SideSheetHeader,
        TypeTitle,
        SideSheetBody,
        IconButton,
        MaterialIcon,
        IconElement,
        Switch,
        RadioButton,
        Slider,
        InputElement,
        StateComponent,
        TypeLabel,
    ],
    templateUrl: './progress-config.html',
    styleUrl: './progress-config.scss',
})
export class ProgressConfig {
    public readonly model = signal({
        indeterminate: false,
        wavy: false,
        thickness: '4',
        progress: 0,
        color: 'primary' as 'primary' | 'secondary' | 'tertiary',
    });
    public readonly fields = form(this.model, (path) => {
        min(path.progress, 0);
        max(path.progress, 100);
        disabled(path.progress, ({ valueOf }) => valueOf(path.indeterminate));
    });
    protected progressValue = computed(() => this.model().progress);

    constructor(
        private sideSheetRef: SideSheetRef<ProgressConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
