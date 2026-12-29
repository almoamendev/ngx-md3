import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-menu-config',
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
    templateUrl: './menu-config.html',
    styleUrl: './menu-config.scss',
})
export class MenuConfig {
    public readonly model = signal({
        vibrant: false,
        overlapTrigger: false,
        xPosition: 'start' as 'start' | 'end' | 'before' | 'after',
        yPosition: 'below' as 'above' | 'below',
        darkMode: true,
        direction: 'ltr' as 'ltr' | 'rtl',
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<MenuConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
