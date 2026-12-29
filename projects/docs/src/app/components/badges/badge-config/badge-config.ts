import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, InputElement, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-badge-config',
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
    templateUrl: './badge-config.html',
    styleUrl: './badge-config.scss',
})
export class BadgeConfig {
    public readonly model = signal({
        badgeType: 'dot' as 'dot' | 'count' | 'overflow' | 'text',
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<BadgeConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
