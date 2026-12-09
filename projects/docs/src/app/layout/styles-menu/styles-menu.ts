import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Divider, IconButton, IconElement, MaterialIcon, NavigationGroup, NavigationItem, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-styles-menu',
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
    templateUrl: './styles-menu.html',
    styleUrl: './styles-menu.scss',
})
export class StylesMenu {
    constructor(
        private sideSheetRef: SideSheetRef<StylesMenu>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
