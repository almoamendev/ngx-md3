import { Component, signal } from '@angular/core';
import { FieldContext, FormField, disabled, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, ListLeadingSize, ListLeadingType, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, StateComponent, Switch, TypeLabel, Divider } from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-list-config',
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
        Divider
    ],
    templateUrl: './list-config.html',
    styleUrl: './list-config.scss',
})
export class ListConfig {
    // md3-list options
    public readonly model = signal({
        listVariant: 'expressive' as 'expressive' | 'baseline',
        listType: 'standard' as 'standard' | 'segmented',
        listDraggable: false,
        listDragHandle: false,
        supportingText: true,
        itemDisabled: false,
        itemPrimaryAction: false,
        itemSlotsAlignment: 'center' as 'start' | 'center' | 'end',
        itemSelected: false,
        itemInput: 'checkbox' as 'checkbox' | 'radio' | 'switch',
        leadingItem: true,
        leadingType: 'icon' as ListLeadingType,
        leadingSize: 'image' as ListLeadingSize,
        leadingInput: false,
        trailingItem: true,
        trailingType: 'text',
        trailingInput: false,
    });
    public readonly fields = form(this.model, (path) => {
        const selectionInput = ({ valueOf }: FieldContext<unknown>) =>
            (valueOf(path.leadingItem) && valueOf(path.leadingInput))
            || (valueOf(path.trailingItem) && valueOf(path.trailingInput));
        const noLeading = ({ valueOf }: FieldContext<unknown>) => !valueOf(path.leadingItem);

        disabled(path.listType, ({ valueOf }) => valueOf(path.listVariant) === 'baseline');
        disabled(path.itemSelected, (context) => !noLeading(context) && selectionInput(context));
        disabled(path.itemPrimaryAction, selectionInput);
        disabled(path.itemInput, (context) => noLeading(context) || !selectionInput(context));
        disabled(path.itemDisabled, (context) => !selectionInput(context) && !context.valueOf(path.itemPrimaryAction));
        disabled(path.leadingInput, noLeading);
        disabled(path.leadingType, (context) => noLeading(context) || context.valueOf(path.leadingInput));
        disabled(path.leadingSize, (context) => noLeading(context) || context.valueOf(path.leadingInput)
            || context.valueOf(path.leadingType) !== 'media');
        disabled(path.trailingInput, ({ valueOf }) => !valueOf(path.trailingItem));
        disabled(path.trailingType, ({ valueOf }) => !valueOf(path.trailingItem) || valueOf(path.trailingInput));
    });

    // md3-list-item options

    // md3-list-leading options
    
    // md3-list-slot="trailing" options

    constructor(
        private sideSheetRef: SideSheetRef<ListConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
