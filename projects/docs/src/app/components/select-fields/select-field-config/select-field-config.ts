import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-select-field-config',
    imports: [
        FormField,
        SideSheetHeader,
        TypeTitle,
        SideSheetBody,
        IconButton,
        MaterialIcon,
        IconElement,
        RadioButton,
        Switch,
        InputElement,
        StateComponent,
        TypeLabel,
        TypeBody,
    ],
    templateUrl: './select-field-config.html',
    styleUrl: './select-field-config.scss',
})
export class SelectFieldConfig {
    public readonly model = signal({
        fieldType: 'filled' as 'filled' | 'outlined',
        menuColors: 'standard' as 'standard' | 'vibrant',
        multiple: false,
        searchable: false,
        displayFormat: 'labels' as 'labels' | 'count' | 'summary',
        leadingIcon: false,
        supportingText: false,
        disabled: false,
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<SelectFieldConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
