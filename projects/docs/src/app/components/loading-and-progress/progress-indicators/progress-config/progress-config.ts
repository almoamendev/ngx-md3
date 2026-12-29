import { Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, Slider, StateComponent, Switch, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-progress-config',
    imports: [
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
    public indeterminate: FormControl = new FormControl<boolean>(false);
    public wavy: FormControl = new FormControl<boolean>(false);
    public thickness: FormControl = new FormControl<string>('4');
    public progress: FormControl = new FormControl<number>(0);
    protected progressValue = toSignal(this.progress.valueChanges, { initialValue: this.progress.value });
    public color: FormControl = new FormControl<'primary' | 'secondary' | 'tertiary'>('primary');

    constructor(
        private sideSheetRef: SideSheetRef<ProgressConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
