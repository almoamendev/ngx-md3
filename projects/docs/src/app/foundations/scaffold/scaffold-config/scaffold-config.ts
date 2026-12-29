import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-scaffold-config',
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
    ],
    templateUrl: './scaffold-config.html',
    styleUrl: './scaffold-config.scss',
})
export class ScaffoldConfig {
    public readonly model = signal({
        showTopBar: true,
        showBottomBar: false,
        showLeadingRail: true,
        showTrailingRail: false,
        showStartPane: false,
        showEndPane: false,
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<ScaffoldConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
