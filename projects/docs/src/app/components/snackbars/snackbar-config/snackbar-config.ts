import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-snackbar-config',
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
    templateUrl: './snackbar-config.html',
    styleUrl: './snackbar-config.scss',
})
export class SnackbarConfig {
    public readonly model = signal({
        showCloseIcon: false,
        stackedAction: false,
        replaceCurrent: false,
        duration: '4000',
        politeness: 'polite' as 'polite' | 'assertive',
        scheme: 'inherit' as 'inherit' | 'light' | 'dark',
        direction: 'ltr' as 'ltr' | 'rtl',
        position: 'start' as 'start' | 'center' | 'end',
        bottomOffset: '0',
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<SnackbarConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
