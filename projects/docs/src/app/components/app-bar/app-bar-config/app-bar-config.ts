import { Component, signal } from '@angular/core';
import { FormField, disabled, form } from '@angular/forms/signals';
import { AppBarScrollingStyle, AppBarType, IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-app-bar-config',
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
    templateUrl: './app-bar-config.html',
    styleUrl: './app-bar-config.scss',
})
export class AppBarConfig {
    public readonly model = signal({
        barType: 'small' as AppBarType,
        customHeader: false,
        scrollStyle: 'elevate' as AppBarScrollingStyle,
        autoHide: false,
        centerAligned: false,
    });
    public readonly fields = form(this.model, (path) => {
        disabled(path.customHeader, ({ valueOf }) => valueOf(path.barType) === 'search');
    });

    constructor(
        private sideSheetRef: SideSheetRef<AppBarConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
