import { Component, signal } from '@angular/core';
import { FormField, disabled, form } from '@angular/forms/signals';
import { IconButton, IconElement, InputElement, MaterialIcon, RadioButton, SideSheetBody, SideSheetHeader, TypeTitle, SideSheetRef, SliderOrientation, SliderSize, StateComponent, Switch, TypeLabel } from '@almoamendev/ngx-md3';

export type SliderValueFormat = 'none' | 'percent' | 'celsius';
export type SliderVariant = 'standard' | 'centered' | 'range';

@Component({
    selector: 'app-slider-config',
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
        TypeLabel,
    ],
    templateUrl: './slider-config.html',
    styleUrl: './slider-config.scss',
})
export class SliderConfig {
    public readonly model = signal({
        showIcon: false,
        sliderSize: 'x-small' as SliderSize,
        showValueLabel: false,
        disable: false,
        variant: 'standard' as SliderVariant,
        orientation: 'horizontal' as SliderOrientation,
        showStops: false,
        valueFormat: 'none' as SliderValueFormat,
    });
    public readonly fields = form(this.model, (path) => {
        disabled(path.showIcon, ({ valueOf }) =>
            ['x-small', 'small'].includes(valueOf(path.sliderSize))
            || valueOf(path.variant) !== 'standard');
        disabled(path.valueFormat, ({ valueOf }) => !valueOf(path.showValueLabel));
    });

    constructor(
        private sideSheetRef: SideSheetRef<SliderConfig>
    ) {
    }

    public close(): void {
        this.sideSheetRef.close();
    }
}
