import { afterNextRender, computed, Directive, effect, ElementRef, inject, Injector, OnDestroy } from '@angular/core';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import { LIST_REORDER_STATE, List, ListItem, ListReorderState } from '@almoamendev/ngx-md3/list';
import { injectListReorderMessages, ListReorderMessages } from './list-reorder-messages';

/** A keyboard reorder in progress: one picked-up item and the position it would be dropped at. */
interface KeyboardSort {
    handle: HTMLElement;
    items: CdkDrag[];
    /** Index the item was picked up from. */
    origin: number;
    /** Index the item would be dropped at. */
    target: number;
    /** Where every item was when the item was picked up. */
    rects: { top: number; height: number }[];
    gap: number;
    name: string;
}

/**
 * Lets the items of a `draggable` list be reordered by dragging. Emits `dropped` with the item's
 * `previousIndex` and `currentIndex`; the list does not change your data.
 */
@Directive({
    selector: 'md3-list[draggable]',
    hostDirectives: [
        {
            directive: CdkDropList,
            outputs: ['cdkDropListDropped: dropped'],
        },
    ],
    providers: [
        { provide: LIST_REORDER_STATE, useExisting: ListReorder },
    ],
})
export class ListReorder implements ListReorderState, OnDestroy {
    private list = inject(List, { self: true });
    private dropList = inject(CdkDropList, { self: true });
    private injector = inject(Injector);
    private announcer = inject(LiveAnnouncer);
    private messages = injectListReorderMessages();
    private sort: KeyboardSort | null = null;

    public readonly enabled = computed(() => this.list.draggable());

    constructor() {
        this.dropList.lockAxis = 'y';

        effect(() => {
            this.dropList.disabled = !this.enabled();

            if (!this.enabled()) {
                this.cancelSort(false);
            }
        });
    }

    ngOnDestroy(): void {
        this.clearSort();
    }

    /**
     * Handles a key pressed on a drag handle. Returns whether the key was used, so the handle can stop it
     * from also scrolling the page or clicking the row.
     */
    public handleKeydown(event: KeyboardEvent, handle: HTMLElement, itemElement: HTMLElement): boolean {
        const sort = this.sort?.handle === handle ? this.sort : null;

        if (!sort) {
            if (event.key === ' ' || event.key === 'Enter') {
                this.pickUp(handle, itemElement);
                return true;
            }

            return false;
        }

        switch (event.key) {
            case 'ArrowUp':
                this.moveTo(sort.target - 1);
                return true;
            case 'ArrowDown':
                this.moveTo(sort.target + 1);
                return true;
            case 'Home':
                this.moveTo(0);
                return true;
            case 'End':
                this.moveTo(sort.items.length - 1);
                return true;
            case ' ':
            case 'Enter':
                this.drop(event);
                return true;
            case 'Escape':
                this.cancelSort(true);
                return true;
            default:
                return false;
        }
    }

    /** Cancels the keyboard reorder started from `handle`, if there is one. */
    public cancelSortFrom(handle: HTMLElement): void {
        if (this.sort?.handle === handle) {
            this.cancelSort(true);
        }
    }

    private pickUp(handle: HTMLElement, itemElement: HTMLElement): void {
        this.cancelSort(false);

        // The drop list's own order: it is what `previousIndex` and `currentIndex` count in for a mouse drag,
        // so a keyboard drop reports the same indices for the same move.
        const items = this.dropList.getSortedItems();
        const origin = items.findIndex((item) => item.element.nativeElement === itemElement);

        if (origin < 0) {
            return;
        }

        const rects = items.map((item) => {
            const rect = item.element.nativeElement.getBoundingClientRect();

            return { top: rect.top, height: rect.height };
        });
        const gap = rects.length > 1 ? rects[1].top - (rects[0].top + rects[0].height) : 0;
        const name = this.itemName(itemElement);

        this.sort = { handle, items, origin, target: origin, rects, gap, name };
        this.dropList.element.nativeElement.classList.add('md3-keyboard-sorting');
        items.forEach((item) => item.element.nativeElement.classList.add('md3-reordering'));
        itemElement.classList.add('md3-lifted');
        this.announce(this.messages.pickedUp({ name, position: origin + 1, total: items.length }));
    }

    private moveTo(index: number): void {
        const sort = this.sort;

        if (!sort) {
            return;
        }

        const target = Math.min(Math.max(index, 0), sort.items.length - 1);

        if (target === sort.target) {
            return;
        }

        sort.target = target;
        this.layout(sort);
        this.announce(this.messages.moved({ name: sort.name, position: target + 1, total: sort.items.length }));
        sort.items[sort.origin].element.nativeElement.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    /**
     * The DOM keeps its order while an item is picked up and the rows are only shifted with a transform, the
     * way the CDK shifts them during a mouse drag. The order changes once, when the app reacts to `dropped`.
     * That keeps `previousIndex` and `currentIndex` simple (the index it was picked up from and the one it
     * is dropped at), keeps the focused handle in place, and makes cancelling a matter of clearing the
     * transforms.
     */
    private layout(sort: KeyboardSort): void {
        const order = sort.items.map((_, index) => index);

        order.splice(sort.origin, 1);
        order.splice(sort.target, 0, sort.origin);

        let top = sort.rects[0].top;

        for (const index of order) {
            const offset = Math.round(top - sort.rects[index].top);

            sort.items[index].element.nativeElement.style.transform = offset ? `translate3d(0, ${offset}px, 0)` : '';
            top += sort.rects[index].height + sort.gap;
        }
    }

    private drop(event: KeyboardEvent): void {
        const sort = this.sort;

        if (!sort) {
            return;
        }

        this.clearSort();

        const dropped: CdkDragDrop<any> = {
            previousIndex: sort.origin,
            currentIndex: sort.target,
            item: sort.items[sort.origin],
            container: this.dropList,
            previousContainer: this.dropList,
            isPointerOverContainer: false,
            distance: { x: 0, y: 0 },
            dropPoint: { x: 0, y: 0 },
            // Typed as a mouse or touch event by the CDK; here it is the key that dropped the item.
            event: event as unknown as MouseEvent,
        };

        // The same output a mouse drop ends in, so apps need no new handler.
        this.dropList.dropped.emit(dropped);
        this.announce(this.messages.dropped({ name: sort.name, position: sort.target + 1, total: sort.items.length }));
        this.restoreFocus(sort);
    }

    private cancelSort(announce: boolean): void {
        const sort = this.sort;

        if (!sort) {
            return;
        }

        this.clearSort();

        if (announce) {
            this.announce(this.messages.cancelled({ name: sort.name }));
        }
    }

    private clearSort(): void {
        const sort = this.sort;

        this.sort = null;

        if (!sort) {
            return;
        }

        this.dropList.element.nativeElement.classList.remove('md3-keyboard-sorting');
        sort.items.forEach((item) => {
            const element = item.element.nativeElement;

            element.style.transform = '';
            element.classList.remove('md3-reordering', 'md3-lifted');
        });
    }

    /** Re-rendering the reordered rows can move the focused handle, which drops its focus. */
    private restoreFocus(sort: KeyboardSort): void {
        afterNextRender(() => {
            const handle = sort.handle.isConnected
                ? sort.handle
                : this.dropList.getSortedItems()[sort.target]?.element.nativeElement.querySelector<HTMLElement>('.md3-drag-handle');

            if (handle && document.activeElement !== handle) {
                handle.focus({ preventScroll: true });
            }
        }, { injector: this.injector });
    }

    private announce(message: string): void {
        void this.announcer.announce(message, 'polite');
    }

    /** The item's `aria-label`, `aria-labelledby` or text, without its icons and drag handle. */
    private itemName(itemElement: HTMLElement): string {
        const label = itemElement.getAttribute('aria-label')?.trim();

        if (label) {
            return label;
        }

        const labelledBy = itemElement.getAttribute('aria-labelledby')?.split(/\s+/)
            .map((id) => itemElement.ownerDocument.getElementById(id)?.textContent ?? '')
            .join(' ');
        const clone = itemElement.cloneNode(true) as HTMLElement;

        clone.querySelectorAll('.md3-drag-handle, md3-icon, [aria-hidden="true"], style, script').forEach((node) => node.remove());

        const text = (labelledBy?.trim() || clone.textContent || '').replace(/\s+/g, ' ').trim();

        return text || this.messages.defaultItemName;
    }
}

/** Makes a list item draggable while its list is reorderable and the item is not `drag-disabled`. */
@Directive({
    selector: 'md3-list-item, label[md3-list-item], button[md3-list-item], a[md3-list-item]',
    hostDirectives: [CdkDrag],
})
export class ListReorderItem {
    private listItem = inject(ListItem, { self: true });
    private drag = inject(CdkDrag, { self: true });

    constructor() {
        // Keep the preview inside the list so it inherits the list's tokens.
        this.drag.previewContainer = 'parent';

        effect(() => {
            this.drag.disabled = !this.listItem.isDraggable();
        });
    }
}

/**
 * Limits dragging of the list item it sits in to this element. Items without a handle can still be
 * dragged by the whole item.
 *
 * The handle is also the keyboard way to reorder. Space or Enter picks the item up, the arrow keys move
 * it (Home and End to the first and last position), Space or Enter drops it, and Escape or leaving the
 * handle cancels. Each step is announced to screen readers, and a drop emits the list's `dropped` output
 * like a mouse drop does. Set `aria-label` on the handle to name it; the other strings come from
 * `LIST_REORDER_MESSAGES`.
 *
 * ```html
 * <md3-list-item>
 *   Only the icon drags
 *   <md3-icon md3-list-slot="trailing" md3-drag-handle>drag_indicator</md3-icon>
 * </md3-list-item>
 * ```
 */
@Directive({
    selector: '[md3-drag-handle]',
    host: {
        'class': 'md3-drag-handle',
        '[attr.tabindex]': 'interactive() ? 0 : null',
        '[attr.role]': 'interactive() ? "button" : null',
        '[attr.aria-roledescription]': 'interactive() ? messages.handleRoleDescription : null',
        '[attr.aria-label]': 'label()',
        '(keydown)': 'onKeydown($event)',
        '(keyup)': 'onKeyup($event)',
        '(blur)': 'onBlur()',
        '(pointerdown)': 'onPointerDown()',
    },
    hostDirectives: [CdkDragHandle],
})
export class ListDragHandle {
    private element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    private listItem = inject(ListItem, { optional: true });
    private reorder = inject(ListReorder, { optional: true });
    private appLabel = this.element.getAttribute('aria-label');
    private appLabelledBy = this.element.hasAttribute('aria-labelledby');

    protected messages: ListReorderMessages = injectListReorderMessages();

    /** The handle works while its item can be dragged; otherwise it is neither focusable nor a button. */
    protected interactive = computed(() => !!this.reorder && !!this.listItem?.isDraggable());
    protected label = computed(() => {
        if (this.appLabel || !this.interactive() || this.appLabelledBy) {
            return this.appLabel;
        }

        return this.messages.handleLabel;
    });

    constructor() {
        effect(() => {
            if (!this.interactive()) {
                this.reorder?.cancelSortFrom(this.element);
            }
        });
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (!this.interactive() || event.target !== this.element || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
            return;
        }

        if (this.reorder?.handleKeydown(event, this.element, this.listItem!.element)) {
            event.preventDefault();
            event.stopPropagation();
        }
    }

    /** A click is sent on the key's release; the key is ours, so it must not also activate the row. */
    protected onKeyup(event: KeyboardEvent): void {
        if (this.interactive() && event.target === this.element && (event.key === ' ' || event.key === 'Enter')) {
            event.preventDefault();
            event.stopPropagation();
        }
    }

    protected onBlur(): void {
        this.reorder?.cancelSortFrom(this.element);
    }

    /** Pressing the handle with a pointer ends a keyboard reorder before the mouse or touch drag starts. */
    protected onPointerDown(): void {
        this.reorder?.cancelSortFrom(this.element);
    }
}

/** Add to a component's `imports` to make its `draggable` lists reorderable. */
export const LIST_REORDER = [ListReorder, ListReorderItem, ListDragHandle] as const;
