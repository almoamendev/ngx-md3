import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { ButtonGroupSelection, ButtonSize, IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-button-group-config',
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
    templateUrl: './button-group-config.html',
    styleUrl: './button-group-config.scss',
})
export class ButtonGroupConfig {
    public readonly model = signal({
        buttonSize: 'small' as ButtonSize,
        isConntected: false,
        selectionType: 'none' as ButtonGroupSelection,
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<ButtonGroupConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
