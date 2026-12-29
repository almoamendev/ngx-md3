import { Component, signal, computed } from '@angular/core';
import { FormField, form, max, min } from '@angular/forms/signals';
import {
    CarouselAlignment,
    CarouselLayout,
    Checkbox,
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
        FormField,
        SideSheetHeader,
        TypeTitle,
        SideSheetBody,
        IconButton,
        MaterialIcon,
        IconElement,
        RadioButton,
        Checkbox,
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
    public readonly model = signal({
        layout: 'multi-browse' as CarouselLayout,
        multiAspect: false,
        alignment: 'start' as CarouselAlignment,
        itemSize: 200,
        gap: 8,
        itemCount: 10,
        aspectRatio: '16/9',
    });
    public readonly fields = form(this.model, (path) => {
        min(path.itemSize, 96);
        max(path.itemSize, 384);
        min(path.gap, 0);
        max(path.gap, 32);
        min(path.itemCount, 1);
        max(path.itemCount, 16);
    });
    protected itemSizeValue = computed(() => this.model().itemSize);
    protected gapValue = computed(() => this.model().gap);
    protected itemCountValue = computed(() => this.model().itemCount);

    constructor(
        private sideSheetRef: SideSheetRef<CarouselConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
