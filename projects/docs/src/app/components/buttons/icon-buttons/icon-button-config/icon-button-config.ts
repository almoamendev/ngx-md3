import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { ButtonSize, IconButton, IconButtonType, IconButtonWidth, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-icon-button-config',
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
    templateUrl: './icon-button-config.html',
    styleUrl: './icon-button-config.scss',
})
export class IconButtonConfig {
    public readonly model = signal({
        buttonSize: 'small' as ButtonSize,
        buttonType: 'filled' as IconButtonType,
        buttonWidth: 'default' as IconButtonWidth,
        isSquared: false,
        isSelected: 'none' as 'none' | 'toggle',
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<IconButtonConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
