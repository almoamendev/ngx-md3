import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { ButtonSize, ButtonType, IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-button-config',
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
    templateUrl: './button-config.html',
    styleUrl: './button-config.scss',
})
export class ButtonConfig {
    public readonly model = signal({
        showIcon: true,
        buttonSize: 'small' as ButtonSize,
        buttonType: 'filled' as ButtonType,
        isSquared: false,
        isSelected: 'none' as 'none' | 'toggle',
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<ButtonConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
