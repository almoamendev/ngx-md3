import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-nav-bar-config',
    imports: [
        FormField,
        SideSheetHeader,
        TypeTitle,
        SideSheetBody,
        IconButton,
        MaterialIcon,
        IconElement,
        RadioButton,
        InputElement,
        StateComponent,
        TypeLabel,
        TypeBody,
    ],
    templateUrl: './nav-bar-config.html',
    styleUrl: './nav-bar-config.scss',
})
export class NavBarConfig {
    public readonly model = signal({
        badge: 'none' as 'none' | 'dot' | 'count',
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<NavBarConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
