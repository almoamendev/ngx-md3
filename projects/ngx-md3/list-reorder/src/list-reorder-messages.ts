import { inject, InjectionToken, Provider } from '@angular/core';

/** What a keyboard reorder announcement is about. `position` is 1-based. */
export interface ListReorderAnnouncement {
    /** The item's accessible name, or `defaultItemName` when it has none. */
    name: string;
    position: number;
    total: number;
}

/** Every string the keyboard reordering of a draggable list shows or announces. */
export interface ListReorderMessages {
    /** `aria-label` of a drag handle that has none. */
    handleLabel: string;
    /** `aria-roledescription` of a drag handle. */
    handleRoleDescription: string;
    /** Name used in announcements for an item without an accessible name. */
    defaultItemName: string;
    pickedUp: (announcement: ListReorderAnnouncement) => string;
    moved: (announcement: ListReorderAnnouncement) => string;
    dropped: (announcement: ListReorderAnnouncement) => string;
    cancelled: (announcement: Pick<ListReorderAnnouncement, 'name'>) => string;
}

export const DEFAULT_LIST_REORDER_MESSAGES: ListReorderMessages = {
    handleLabel: 'Reorder',
    handleRoleDescription: 'sortable handle',
    defaultItemName: 'item',
    pickedUp: ({ name, position, total }) => `Picked up ${name}, position ${position} of ${total}`,
    moved: ({ position, total }) => `Moved to position ${position} of ${total}`,
    dropped: ({ position, total }) => `Dropped at position ${position} of ${total}`,
    cancelled: () => 'Reorder cancelled',
};

/**
 * Overrides for the strings of keyboard reordering. Provide only the strings you want to change, for
 * example with `provideListReorderMessages()`; the rest keep their English default.
 */
export const LIST_REORDER_MESSAGES = new InjectionToken<Partial<ListReorderMessages>>('MD3_LIST_REORDER_MESSAGES', {
    providedIn: 'root',
    factory: () => ({}),
});

/** Provides translated or reworded strings for keyboard reordering, app-wide or for one component. */
export function provideListReorderMessages(messages: Partial<ListReorderMessages>): Provider {
    return { provide: LIST_REORDER_MESSAGES, useValue: messages };
}

/** The strings in effect at the injection point: the defaults with the provided overrides on top. */
export function injectListReorderMessages(): ListReorderMessages {
    return { ...DEFAULT_LIST_REORDER_MESSAGES, ...inject(LIST_REORDER_MESSAGES) };
}
