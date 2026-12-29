import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { FabSize, FabType, IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-fabs-config',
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
    templateUrl: './fabs-config.html',
    styleUrl: './fabs-config.scss',
})
export class FabsConfig {
    public readonly model = signal({
        showIcon: true,
        buttonSize: 'small' as FabSize,
        buttonType: 'tonal-primary' as FabType,
        isExtended: false,
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<FabsConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
