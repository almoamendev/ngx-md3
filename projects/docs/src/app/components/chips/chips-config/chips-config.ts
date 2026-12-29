import { Component, signal } from '@angular/core';
import { FormField, disabled, form } from '@angular/forms/signals';
import { ChipStyle, ChipType, IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-chips-config',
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
        TypeLabel,
    ],
    templateUrl: './chips-config.html',
    styleUrl: './chips-config.scss',
})
export class ChipsConfig {
    public readonly model = signal({
        chipType: 'assist' as ChipType,
        chipStyle: 'default' as ChipStyle,
        disabled: false,
        leadingIcon: false,
        avatar: false,
        trailingIcon: false,
    });
    public readonly fields = form(this.model, (path) => {
        disabled(path.leadingIcon, ({ valueOf }) => !['assist', 'input'].includes(valueOf(path.chipType)));
        disabled(path.avatar, ({ valueOf }) => valueOf(path.chipType) !== 'input');
        disabled(path.trailingIcon, ({ valueOf }) => valueOf(path.chipType) !== 'filter');
    });

    constructor(
        private sideSheetRef: SideSheetRef<ChipsConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
