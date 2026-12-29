import { Component, signal, computed } from '@angular/core';
import { FieldContext, FormField, disabled, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, ToolbarAlignment, ToolbarColor, ToolbarScrollAction, ToolbarType, TypeBody, TypeLabel } from '@almoamendev/ngx-md3';

/** `auto` lets the scaffold region pick the orientation. */
export type ToolbarOrientationChoice = 'horizontal' | 'vertical';

@Component({
    selector: 'app-toolbar-config',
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
    templateUrl: './toolbar-config.html',
    styleUrl: './toolbar-config.scss',
})
export class ToolbarConfig {
    public readonly model = signal({
        toolbarType: 'floating' as ToolbarType,
        toolbarColor: 'standard' as ToolbarColor,
        orientation: 'horizontal' as ToolbarOrientationChoice,
        alignment: 'center' as ToolbarAlignment,
        scrollAction: 'none' as ToolbarScrollAction,
        fabPosition: 'end' as 'start' | 'end',
        showFab: false,
        persistentItem: false,
    });
    public readonly fields = form(this.model, (path) => {
        const docked = ({ valueOf }: FieldContext<unknown>) => valueOf(path.toolbarType) === 'docked';
        disabled(path.fabPosition, docked);
        disabled(path.showFab, docked);
        disabled(path.persistentItem, docked);
        disabled(path.scrollAction, ({ valueOf }) => valueOf(path.orientation) === 'vertical');
    });

    protected disableCollapse = computed(() =>
        this.model().orientation !== 'vertical' && this.model().toolbarType === 'docked');

    constructor(
        private sideSheetRef: SideSheetRef<ToolbarConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
