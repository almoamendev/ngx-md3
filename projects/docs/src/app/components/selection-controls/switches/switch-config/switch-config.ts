import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-switch-config',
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
        TypeBody,
    ],
    templateUrl: './switch-config.html',
    styleUrl: './switch-config.scss',
})
export class SwitchConfig {
    public readonly model = signal({
        disableStateLayer: false,
        disable: false,
        singleIcon: false,
        unselectedIcon: false,
        selectedIcon: false,
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<SwitchConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
