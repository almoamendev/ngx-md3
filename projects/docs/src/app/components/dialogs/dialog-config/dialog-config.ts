import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-dialog-config',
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
    templateUrl: './dialog-config.html',
    styleUrl: './dialog-config.scss',
})
export class DialogConfig {
    public readonly model = signal({
        showIcon: true,
        closeEvents: true,
        darkMode: true,
        direction: 'ltr' as 'ltr' | 'rtl',
        previousDialog: 'close' as 'close' | 'hide',
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<DialogConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
