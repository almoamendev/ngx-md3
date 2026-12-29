import { booleanAttribute, Component, computed, contentChild, effect, input, signal, viewChild } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { fromEvent } from 'rxjs';
import { InputElement, StateComponent, LIST_ITEM_CONTROL, ListItemControl, boundFieldState } from '@almoamendev/ngx-md3/core';

@Component({
    selector: 'md3-radio-button',
    providers: [{ provide: LIST_ITEM_CONTROL, useExisting: RadioButton }],
    imports: [
        StateComponent
    ],
    templateUrl: './radio-button.html',
    styleUrl: './radio-button.scss',
})
export class RadioButton implements ListItemControl {
    /** @docs-private */
    public readonly listItemControlType = 'radio' as const;

    private stateComponent = viewChild<StateComponent>(StateComponent);
    private input = contentChild(InputElement);
    private formField = contentChild(InputElement, { read: FormField });
    private fieldState = boundFieldState(this.formField);
    private nativeInputError = signal(false);
    private nativeValue = signal<string | undefined>(undefined);

    public disableStateLayer = input<boolean, unknown>(false, {
        alias: 'disable-state-layer',
        transform: booleanAttribute
    });

    public state = signal<boolean>(false);

    private inputError = computed<boolean>(() => {
        const field = this.fieldState();
        if (field) {
            return field.invalid() && (field.touched() || field.dirty());
        }

        const input = this.input()?.nativeElement;
        if (!input) {
            return false;
        }

        this.nativeInputError();
        return this.hasNativeInputError(input);
    });

    private inputDisabledState = signal<boolean>(false);
    public isDisabled = computed<boolean>(() => this.fieldState()?.disabled() ?? this.inputDisabledState());

    constructor() {
        effect(() => {
            this.stateComponent()?.setStateLayer(!this.disableStateLayer());
        });

        effect((onCleanup) => {
            const input = this.input()?.nativeElement;
            if (!input) {
                return;
            }

            this.syncStateFromInput(input);
            this.syncNativeInputState(input);

            const inputEvents = fromEvent(input, 'change').subscribe(() => {
                this.syncStateFromInput(input);
                this.syncNativeInputState(input);
            });

            const documentEvents = fromEvent(input.ownerDocument, 'change').subscribe((event) => {
                if (this.isSameRadioGroup(input, event.target)) {
                    this.syncStateFromInput(input);
                    this.syncNativeInputState(input);
                }
            });

            const observer = typeof MutationObserver === 'undefined'
                ? undefined
                : new MutationObserver(() => {
                    if (!this.formField()) {
                        this.syncStateFromInput(input);
                    }

                    this.syncNativeInputState(input);
                });
            observer?.observe(input, {
                attributes: true,
                attributeFilter: ['aria-invalid', 'checked', 'disabled', 'name', 'required', 'value'],
            });

            onCleanup(() => {
                inputEvents.unsubscribe();
                documentEvents.unsubscribe();
                observer?.disconnect();
            });
        });

        effect(() => {
            const field = this.fieldState();
            if (field) {
                this.updateState(field.controlValue() === this.nativeValue());
            }
        });

        effect(() => {
            this.syncAriaInvalidAttribute(this.input()?.nativeElement);
        });
    }

    private updateState(state: boolean = false): void {
        this.state.set(state);
    }

    private syncStateFromInput(input: HTMLInputElement): void {
        this.updateState(input.checked);
    }

    private isSameRadioGroup(input: HTMLInputElement, target: EventTarget | null): boolean {
        return target instanceof HTMLInputElement
            && target.type === 'radio'
            && target.name === input.name
            && target.form === input.form;
    }

    private syncNativeInputState(input: HTMLInputElement): void {
        this.nativeInputError.set(this.hasNativeInputError(input));
        this.inputDisabledState.set(input.disabled);
        this.nativeValue.set(input.value);
    }

    private hasNativeInputError(input: HTMLInputElement): boolean {
        return !input.validity.valid || input.ariaInvalid === 'true';
    }

    private syncAriaInvalidAttribute(input: HTMLInputElement | undefined): void {
        const value = this.inputError() ? 'true' : 'false';
        if (input && input.getAttribute('aria-invalid') !== value) {
            input.setAttribute('aria-invalid', value);
        }
    }
}
