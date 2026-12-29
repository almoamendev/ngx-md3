import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-checkbox-config',
    imports: [
        FormField,
        SideSheetHeader,
        TypeTitle,
        SideSheetBody,
        IconButton,
        MaterialIcon,
        IconElement,
        Switch,
        InputElement,
        StateComponent,
        TypeLabel,
    ],
    templateUrl: './checkbox-config.html',
    styleUrl: './checkbox-config.scss',
})
export class CheckboxConfig {
    public readonly model = signal({
        disableStateLayer: false,
        disable: false,
        setError: false,
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<CheckboxConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
