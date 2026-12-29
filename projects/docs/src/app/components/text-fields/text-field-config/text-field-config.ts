import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-text-field-config',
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
    templateUrl: './text-field-config.html',
    styleUrl: './text-field-config.scss',
})
export class TextFieldConfig {
    public readonly model = signal({
        fieldType: 'filled' as 'filled' | 'outlined',
        leadingIcon: false,
        trailingIcon: 'none' as 'none' | 'icon' | 'button',
        supportingText: false,
        counter: false,
        textarea: false,
        disabled: false,
        error: false,
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<TextFieldConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
