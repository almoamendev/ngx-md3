import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, ListItem, ListSlot, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-grid-config',
    imports: [
        FormField,
        SideSheetHeader,
        TypeTitle,
        SideSheetBody,
        ListItem,
        ListSlot,
        MaterialIcon,
        IconButton,
        IconElement,
        RadioButton,
        InputElement,
        MaterialIcon,
        TypeBody,
    ],
    templateUrl: './grid-config.html',
    styleUrl: './grid-config.scss',
})
export class GridConfig {
    public readonly model = signal({
        columns: 'auto',
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<GridConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
