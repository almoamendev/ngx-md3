import { Component, input, signal, Signal } from '@angular/core';
import { ButtonContext, MD3_BUTTON_CONTEXT, ButtonSize, IconButtonWidth } from '@almoamendev/ngx-md3/button';

@Component({
    selector: 'md3-side-sheet-header',
    imports: [
    ],
    templateUrl: './side-sheet-header.html',
    styleUrl: './side-sheet-header.scss',
    providers: [
        {
            provide: MD3_BUTTON_CONTEXT,
            useExisting: SideSheetHeader,
        },
    ],
})
export class SideSheetHeader implements ButtonContext {
    // context values
    buttonContextSize: Signal<ButtonSize> = signal("small");
    buttonContextWidth: Signal<IconButtonWidth> = signal("default");
}
