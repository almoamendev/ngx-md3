import { Component, signal } from '@angular/core';
import { FormField, disabled, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-nav-rail-config',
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
    templateUrl: './nav-rail-config.html',
    styleUrl: './nav-rail-config.scss',
})
export class NavRailConfig {
    public readonly model = signal({
        expanded: false,
        hideMenuButton: false,
        fullWidthIndicator: false,
        menuAlignment: 'start' as 'start' | 'center' | 'end',
        containerStyle: 'none' as 'none' | 'elevated' | 'divider',
        collapsedLayout: 'compact' as 'compact' | 'narrow' | 'hidden',
        expandedLayout: 'standard' as 'standard' | 'modal',
        showFab: false,
        badge: 'none' as 'none' | 'dot' | 'count',
        collapseMode: 'none' as 'none' | 'hide' | 'show',
    });
    public readonly fields = form(this.model, (path) => {
        disabled(path.containerStyle, ({ valueOf }) => valueOf(path.collapsedLayout) === 'hidden');
    });

    constructor(
        private sideSheetRef: SideSheetRef<NavRailConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
