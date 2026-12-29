import { effect, EffectRef, Injector, untracked, WritableSignal } from '@angular/core';

/**
 * Ties a config sheet to the page that opened it: seeds the sheet's model with the page's
 * current values, then hands every later change back to the page. Destroy the returned
 * effect when the sheet closes.
 */
export function bindConfig<T extends object>(
    model: WritableSignal<T>,
    initial: NoInfer<Partial<T>>,
    apply: (value: T) => void,
    injector: Injector,
): EffectRef {
    model.update((value) => ({ ...value, ...initial }));

    return effect(() => {
        const value = model();
        untracked(() => apply(value));
    }, { injector });
}
