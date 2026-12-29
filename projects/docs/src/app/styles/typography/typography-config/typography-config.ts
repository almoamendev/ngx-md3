import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TextColor, TextSize, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

type TypeScale = 'display' | 'headline' | 'title' | 'body' | 'label';

@Component({
    selector: 'app-typography-config',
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
    templateUrl: './typography-config.html',
    styleUrl: './typography-config.scss',
})
export class TypographyConfig {
    public readonly model = signal({
        scale: 'display' as TypeScale,
        size: 'large' as TextSize,
        emphasized: false,
        color: 'default' as TextColor | 'default',
    });
    public readonly fields = form(this.model);

    constructor(
        private sideSheetRef: SideSheetRef<TypographyConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
