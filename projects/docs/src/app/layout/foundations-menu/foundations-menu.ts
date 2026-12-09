import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Divider, IconButton, IconElement, MaterialIcon, NavigationGroup, NavigationItem, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-foundations-menu',
    imports: [
        SideSheetHeader,
        TypeTitle,
        SideSheetBody,
        IconButton,
        IconElement,
        MaterialIcon,
        RouterLink,
        NavigationGroup,
        NavigationItem,
        Divider,
    ],
    templateUrl: './foundations-menu.html',
    styleUrl: './foundations-menu.scss',
})
export class FoundationsMenu {
    constructor(
        private sideSheetRef: SideSheetRef<FoundationsMenu>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
