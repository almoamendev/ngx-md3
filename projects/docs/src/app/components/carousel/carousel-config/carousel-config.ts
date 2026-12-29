import { Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import {
    CarouselAlignment,
    IconButton,
    IconElement,
    InputElement,
    MaterialIcon,
    RadioButton,
    SideSheetBody,
    SideSheetHeader,
    TypeTitle,
    SideSheetRef,
    Slider,
    StateComponent,
    TypeBody,
    TypeLabel,
} from '@almoamendev/ngx-md3';

@Component({
    selector: 'app-carousel-config',
    imports: [
        SideSheetHeader,
        TypeTitle,
        SideSheetBody,
        IconButton,
        MaterialIcon,
        IconElement,
        RadioButton,
        Slider,
        InputElement,
        StateComponent,
        TypeBody,
        TypeLabel,
    ],
    templateUrl: './carousel-config.html',
    styleUrl: './carousel-config.scss',
})
export class CarouselConfig {
    public alignment: FormControl = new FormControl<CarouselAlignment>('start');
    public itemSize: FormControl = new FormControl<number>(200);
    protected itemSizeValue = toSignal(this.itemSize.valueChanges, { initialValue: this.itemSize.value });
    public gap: FormControl = new FormControl<number>(8);
    protected gapValue = toSignal(this.gap.valueChanges, { initialValue: this.gap.value });
    public itemCount: FormControl = new FormControl<number>(10);
    protected itemCountValue = toSignal(this.itemCount.valueChanges, { initialValue: this.itemCount.value });
    public aspectRatio: FormControl = new FormControl<string>('16/9');

    constructor(
        private sideSheetRef: SideSheetRef<CarouselConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
