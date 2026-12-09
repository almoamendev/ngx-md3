import { Component } from '@angular/core';
import { FormControl } from '@angular/forms';
import { IconButton, IconElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, InputElement, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-badge-config',
    imports: [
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
    public badgeType: FormControl = new FormControl<'dot' | 'count' | 'overflow' | 'text'>('dot');

    constructor(
        private sideSheetRef: SideSheetRef<BadgeConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
