import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { CardType, IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-card-config',
    imports: [
        FormField,
        SideSheetHeader,
        TypeTitle,
        SideSheetBody,
        IconButton,
        MaterialIcon,
        IconElement,
        RadioButton,
        Switch,
        InputElement,
        StateComponent,
        TypeLabel,
        TypeBody,
    ],
    templateUrl: './card-config.html',
    styleUrl: './card-config.scss',
})
export class CardConfig {
    public readonly model = signal({
        cardType: 'elevated' as CardType,
        interactive: false,
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<CardConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
