import { Component, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconButton, IconElement, InputElement, MaterialIcon, SheetsService, SideSheetRef, SupportingText, TextField, TypeBody, TypeDisplay } from '@almoamendev/ngx-md3';
import { Playground } from '../playground/playground';
import { Shiki } from '../shiki/shiki';
import { TextFieldConfig } from './text-field-config/text-field-config';

import { bindConfig } from '../../shared/bind-config';
@Component({
    selector: 'app-text-fields',
    imports: [
        TextField,
        InputElement,
        SupportingText,
        IconElement,
        IconButton,
        MaterialIcon,
        Playground,
        Shiki,
        TypeBody,
        TypeDisplay,
        RouterLink,
    ],
    templateUrl: './text-fields.component.html',
    styleUrl: './text-fields.component.scss',
})
export class TextFieldsComponent implements OnDestroy {
    private configSheet: SideSheetRef<TextFieldConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public fieldType = signal<'filled' | 'outlined'>('filled');
    public leadingIcon = signal<boolean>(false);
    public trailingIcon = signal<'none' | 'icon' | 'button'>('none');
    public supportingText = signal<boolean>(false);
    public counter = signal<boolean>(false);
    public textarea = signal<boolean>(false);
    public disabled = signal<boolean>(false);
    public error = signal<boolean>(false);

    public apiImport: string = `// Component imports
import {
    TextField,
    InputElement,
    SupportingText, // optional
    IconElement, // optional
    IconButton, // optional
    MaterialIcon, // optional
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputs
public label = input<string | null>(null, {
    alias: 'label',
});
public fieldType = input<'filled' | 'outlined'>('filled', {
    alias: 'field-type',
});
public inputCounter = input<boolean | number>(false, {
    alias: 'input-counter',
});`;

    public apiUsage: string = `<!-- Component usage -->

<!-- basic input -->
<md3-text-field label="Text field">
    <input md3-input-element type="text">
    <div md3-supporting-text>Supporting text</div>
</md3-text-field>

<!-- outlined field with a leading icon -->
<md3-text-field label="Text field" field-type="outlined">
    <md3-icon md3-icon-element="leading">person</md3-icon>
    <input md3-input-element type="text">
</md3-text-field>

<!-- trailing icon -->
<md3-text-field label="Text field">
    <input md3-input-element type="text">
    <md3-icon md3-icon-element="trailing">visibility</md3-icon>
</md3-text-field>

<!-- trailing icon button -->
<md3-text-field label="Text field">
    <input md3-input-element type="text">
    <button md3-icon-button button-type="standard">
        <md3-icon md3-icon-element>close</md3-icon>
    </button>
</md3-text-field>

<!-- character counter -->
<md3-text-field label="Text field" [input-counter]="true">
    <input md3-input-element type="text">
</md3-text-field>

<!-- character counter with a limit -->
<md3-text-field label="Text field" [input-counter]="300">
    <input md3-input-element type="text">
</md3-text-field>

<!-- textarea -->
<md3-text-field label="Text field" [input-counter]="3000">
    <textarea md3-input-element></textarea>
</md3-text-field>

<!-- error state: set aria-invalid on the input, or let a bound form field report it -->
<md3-text-field label="Text field">
    <input md3-input-element type="text" aria-invalid="true">
    <div md3-supporting-text>Error message</div>
</md3-text-field>

<!-- using a signal form field:
     protected model = signal({ name: '' });
     protected profile = form(this.model, (path) => required(path.name)); -->
<md3-text-field label="Text field">
    <input md3-input-element type="text" [formField]="profile.name">
</md3-text-field>`;

    constructor(
        private sheetsService: SheetsService,
    ) {
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(TextFieldConfig, {
            side: 'end',
            type: 'default',
            inset: true,
            closeExisting: true,
            bindDataToInputs: true,
        });
        this.configOpen.set(true);

        this.registerConfigEvents();

        this.configSheet.afterClosed().subscribe((_) => {
            this.configBinding?.destroy();
            this.configSheet = undefined;
            this.configOpen.set(false);
        });
    }

    ngOnDestroy(): void {
        this.configSheet?.close();
    }

    private registerConfigEvents() {
        const config = this.configSheet?.componentInstance;
        if (!config) {
            return;
        }

        this.configBinding = bindConfig(config.model, {
            fieldType: this.fieldType(),
            leadingIcon: this.leadingIcon(),
            trailingIcon: this.trailingIcon(),
            supportingText: this.supportingText(),
            counter: this.counter(),
            textarea: this.textarea(),
            disabled: this.disabled(),
            error: this.error(),
        }, (value) => {
            this.fieldType.set(value.fieldType);
            this.leadingIcon.set(value.leadingIcon);
            this.trailingIcon.set(value.trailingIcon);
            this.supportingText.set(value.supportingText);
            this.counter.set(value.counter);
            this.textarea.set(value.textarea);
            this.disabled.set(value.disabled);
            this.error.set(value.error);
        }, this.injector);
    }
}
