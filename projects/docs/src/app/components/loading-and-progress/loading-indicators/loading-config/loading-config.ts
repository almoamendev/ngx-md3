import { Component, signal, computed } from '@angular/core';
import { FormField, form, max, min } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, Slider, StateComponent, Switch, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-loading-config',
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
    templateUrl: './loading-config.html',
    styleUrl: './loading-config.scss',
})
export class LoadingConfig {
    public readonly model = signal({
        contained: false,
        size: 48,
        color: 'primary' as 'primary' | 'secondary' | 'tertiary',
    });
    public readonly fields = form(this.model, (path) => {
        min(path.size, 24);
        max(path.size, 240);
    });
    protected sizeValue = computed(() => this.model().size);

    constructor(
        private sideSheetRef: SideSheetRef<LoadingConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
