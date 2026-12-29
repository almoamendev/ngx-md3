import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { ButtonSize, IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, SplitButtonType, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-split-button-config',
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
        InputElement,
        StateComponent,
        TypeBody,
        TypeLabel,
    ],
    templateUrl: './split-button-config.html',
    styleUrl: './split-button-config.scss',
})
export class SplitButtonConfig {
    public readonly model = signal({
        primaryButton: 'icon' as 'icon' | 'button',
        buttonSize: 'small' as ButtonSize,
        buttonType: 'filled' as SplitButtonType,
        flipTrailingIcon: true,
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<SplitButtonConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
