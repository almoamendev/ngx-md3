import { afterRenderEffect, Signal, signal } from '@angular/core';
import type { FieldState, FormField } from '@angular/forms/signals';

/**
 * The state of the field behind a projected `[formField]` input.
 *
 * A component can run before the template that owns the input has bound `[formField]`, for
 * instance inside a sheet created at runtime, and reading the state then throws (NG0950).
 * It is therefore picked up after rendering, and is undefined until then.
 *
 * Call it from an injection context.
 */
export function boundFieldState(
    formField: Signal<FormField<unknown> | undefined>,
): Signal<FieldState<unknown> | undefined> {
    const state = signal<FieldState<unknown> | undefined>(undefined);
    afterRenderEffect(() => state.set(formField()?.state()));

    return state.asReadonly();
}
