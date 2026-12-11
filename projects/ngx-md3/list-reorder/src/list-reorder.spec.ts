import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { List, ListItem } from '@almoamendev/ngx-md3/list';

import { LIST_REORDER } from './list-reorder';
import { provideListReorderMessages } from './list-reorder-messages';

@Component({
  imports: [List, ListItem, LIST_REORDER],
  template: `
    <md3-list type="segmented" [draggable]="draggable()" (dropped)="drop($event)">
      @for (item of items(); track item) {
        <md3-list-item [attr.data-item]="item" [drag-disabled]="item === 'C'"></md3-list-item>
      }
    </md3-list>
    <md3-list>
      <md3-list-item>Plain</md3-list-item>
    </md3-list>
  `,
  styles: `md3-list { display: block; width: 200px; } md3-list-item { display: block; height: 40px; }`,
})
class ReorderListHost {
  public draggable = signal(true);
  public items = signal(['A', 'B', 'C']);
  public drops = 0;

  public drop(event: CdkDragDrop<unknown>): void {
    this.drops++;
    const next = [...this.items()];
    moveItemInArray(next, event.previousIndex, event.currentIndex);
    this.items.set(next);
  }
}

describe('ListReorder', () => {
  let fixture: ComponentFixture<ReorderListHost>;
  let host: ReorderListHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReorderListHost]
    })
    .compileComponents();

    spyOn(console, 'warn');
    fixture = TestBed.createComponent(ReorderListHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function items(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('md3-list:first-of-type > md3-list-item:not(.cdk-drag-preview)'));
  }

  function drags(): CdkDrag[] {
    return fixture.debugElement.queryAll((el) => el.name === 'md3-list-item').map((el) => el.injector.get(CdkDrag));
  }

  function mouse(target: EventTarget, type: string, x: number, y: number): void {
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: 1, detail: 1 }));
  }

  /** Presses the item, moves it by `dy` pixels and returns a function that releases it. */
  function startDrag(item: HTMLElement, dy: number): () => void {
    const rect = item.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    mouse(item, 'mousedown', x, y);
    fixture.detectChanges();
    mouse(document, 'mousemove', x, y + 10);
    mouse(document, 'mousemove', x, y + dy);
    fixture.detectChanges();

    return () => {
      mouse(document, 'mouseup', x, y + dy);
      fixture.detectChanges();
    };
  }

  async function waitForDrops(count: number): Promise<void> {
    for (let i = 0; i < 100 && host.drops < count; i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    fixture.detectChanges();
  }

  it('should make the list a vertical drop list and its items draggable', () => {
    const list = fixture.debugElement.query((el) => el.name === 'md3-list').injector.get(CdkDropList);

    expect(list.lockAxis).toBe('y');
    expect(list.disabled).toBeFalse();
    expect(drags().map((drag) => drag.disabled)).toEqual([false, false, true, true]);
    expect(items()[0].classList).toContain('draggable');
    expect(items()[0].classList).toContain('md3-state-component');
    expect(items()[0].querySelector(':scope > .md3-state-layer')).not.toBeNull();
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('should reorder the items when one is dropped further down', async () => {
    const release = startDrag(items()[0], 50);
    release();
    await waitForDrops(1);

    expect(host.drops).toBe(1);
    expect(host.items()).toEqual(['B', 'A', 'C']);
    expect(items().map((item) => item.dataset["item"])).toEqual(['B', 'A', 'C']);
  });

  it('should show the dragged item with its state layer in a preview inside the list', async () => {
    const release = startDrag(items()[0], 20);
    const preview = fixture.nativeElement.querySelector('.cdk-drag-preview') as HTMLElement;

    expect(preview).not.toBeNull();
    expect(preview.parentElement?.tagName.toLowerCase()).toBe('md3-list');
    expect(preview.classList).toContain('draggable');
    expect(preview.querySelector(':scope > .md3-state-layer')).not.toBeNull();

    release();
    await waitForDrops(1);
  });

  it('should not drag a drag-disabled item', async () => {
    const release = startDrag(items()[2], -50);

    expect(fixture.nativeElement.querySelector('.cdk-drag-preview')).toBeNull();
    expect(items()[2].classList).not.toContain('draggable');
    expect(items()[2].classList).not.toContain('md3-state-component');

    release();
    await waitForDrops(1);

    expect(host.drops).toBe(0);
    expect(host.items()).toEqual(['A', 'B', 'C']);
  });

  it('should stop dragging while draggable is false', () => {
    host.draggable.set(false);
    fixture.detectChanges();

    expect(drags().every((drag) => drag.disabled)).toBeTrue();
    expect(items()[0].classList).not.toContain('draggable');
    expect(items()[0].classList).not.toContain('md3-state-component');
  });

  it('should leave a list without draggable alone', () => {
    const plain = fixture.nativeElement.querySelectorAll('md3-list')[1] as HTMLElement;

    expect(plain.classList).not.toContain('cdk-drop-list');
    expect(plain.querySelector('md3-list-item')?.classList).not.toContain('draggable');
  });
});

@Component({
  imports: [List, ListItem, LIST_REORDER],
  template: `
    <md3-list draggable (dropped)="drops = drops + 1">
      <md3-list-item data-item="whole">Whole</md3-list-item>
      <md3-list-item data-item="handle">
        Handle
        <span md3-list-slot="trailing" md3-drag-handle data-handle>::</span>
      </md3-list-item>
    </md3-list>
  `,
  styles: `md3-list { display: block; width: 200px; } md3-list-item { display: block; height: 40px; }`,
})
class HandleListHost {
  public drops = 0;
}

describe('ListReorder drag handle', () => {
  let fixture: ComponentFixture<HandleListHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HandleListHost] }).compileComponents();
    fixture = TestBed.createComponent(HandleListHost);
    fixture.detectChanges();
  });

  function item(name: string): HTMLElement {
    return fixture.nativeElement.querySelector(`md3-list-item[data-item=${name}]`);
  }

  function press(target: HTMLElement, dy: number): void {
    const rect = target.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const fire = (el: EventTarget, type: string, py: number) =>
      el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: py, button: 0, buttons: 1, detail: 1 }));

    fire(target, 'mousedown', y);
    fixture.detectChanges();
    fire(document, 'mousemove', y + 10);
    fire(document, 'mousemove', y + dy);
    fixture.detectChanges();
  }

  /** Releases the pointer; a started drag only finishes once its drop animation emits `dropped`. */
  async function release(dragged: boolean): Promise<void> {
    const drops = fixture.componentInstance.drops;

    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, button: 0 }));
    fixture.detectChanges();

    for (let i = 0; dragged && i < 100 && fixture.componentInstance.drops === drops; i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    fixture.detectChanges();
  }

  it('should still drag an item without a handle by the whole item', async () => {
    press(item('whole'), -30);

    expect(fixture.nativeElement.querySelector('.cdk-drag-preview')).not.toBeNull();
    await release(true);
  });

  it('should not drag an item with a handle by the rest of the item', async () => {
    press(item('handle'), 30);

    expect(fixture.nativeElement.querySelector('.cdk-drag-preview')).toBeNull();
    await release(false);
  });

  it('should drag an item with a handle by its handle', async () => {
    press(item('handle').querySelector('[data-handle]') as HTMLElement, 30);

    expect(fixture.nativeElement.querySelector('.cdk-drag-preview')).not.toBeNull();
    await release(true);
  });
});

interface KeyboardRow {
  id: number;
  name: string;
  locked: boolean;
}

@Component({
  imports: [List, ListItem, LIST_REORDER],
  template: `
    <md3-list [draggable]="draggable()" (dropped)="drop($event)">
      @for (row of rows(); track row.id) {
        <md3-list-item [attr.data-row]="row.id" [drag-disabled]="row.locked">
          <span md3-list-slot="content">{{ row.name }}</span>
          <span md3-list-slot="trailing" md3-drag-handle [attr.data-handle]="row.id">::</span>
        </md3-list-item>
      }
    </md3-list>
  `,
  styles: `md3-list { display: block; width: 200px; } md3-list-item { display: block; height: 40px; }`,
})
class KeyboardListHost {
  public draggable = signal(true);
  public rows = signal<KeyboardRow[]>([
    { id: 1, name: 'Apple', locked: false },
    { id: 2, name: 'Banana', locked: false },
    { id: 3, name: 'Cherry', locked: false },
    { id: 4, name: 'Date', locked: true },
    { id: 5, name: 'Elder', locked: false },
  ]);
  public events: CdkDragDrop<unknown>[] = [];

  public drop(event: CdkDragDrop<unknown>): void {
    this.events.push(event);
    const next = [...this.rows()];
    moveItemInArray(next, event.previousIndex, event.currentIndex);
    this.rows.set(next);
  }
}

@Component({
  imports: [List, ListItem, LIST_REORDER],
  template: `
    <md3-list draggable>
      <md3-list-item>
        <span md3-list-slot="trailing" md3-drag-handle aria-label="Move Apple">::</span>
      </md3-list-item>
    </md3-list>
  `,
})
class LabelledHandleHost {}

describe('ListReorder keyboard', () => {
  let fixture: ComponentFixture<KeyboardListHost>;
  let host: KeyboardListHost;
  let announce: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [KeyboardListHost, LabelledHandleHost] }).compileComponents();

    announce = spyOn(TestBed.inject(LiveAnnouncer), 'announce').and.resolveTo();
    fixture = TestBed.createComponent(KeyboardListHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function handle(id: number): HTMLElement {
    return fixture.nativeElement.querySelector(`[data-handle="${id}"]`);
  }

  function row(id: number): HTMLElement {
    return fixture.nativeElement.querySelector(`md3-list-item[data-row="${id}"]`);
  }

  function order(): number[] {
    return Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('md3-list-item')).map((el) => Number(el.dataset['row']));
  }

  function press(target: HTMLElement, key: string): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });

    target.dispatchEvent(event);
    fixture.detectChanges();

    return event;
  }

  function messages(): string[] {
    return announce.calls.allArgs().map((args) => args[0]);
  }

  it('should make an enabled handle a focusable button with a label', () => {
    expect(handle(1).getAttribute('tabindex')).toBe('0');
    expect(handle(1).getAttribute('role')).toBe('button');
    expect(handle(1).getAttribute('aria-roledescription')).toBe('sortable handle');
    expect(handle(1).getAttribute('aria-label')).toBe('Reorder');
    expect(handle(1).classList).toContain('cdk-drag-handle');
  });

  it('should keep an aria-label the app set', () => {
    const labelled = TestBed.createComponent(LabelledHandleHost);

    labelled.detectChanges();

    expect(labelled.nativeElement.querySelector('[md3-drag-handle]').getAttribute('aria-label')).toBe('Move Apple');
  });

  it('should not make the handle of a drag-disabled item interactive', () => {
    expect(handle(4).hasAttribute('tabindex')).toBeFalse();
    expect(handle(4).hasAttribute('role')).toBeFalse();
    expect(handle(4).hasAttribute('aria-roledescription')).toBeFalse();

    const event = press(handle(4), ' ');

    expect(event.defaultPrevented).toBeFalse();
    expect(row(4).classList).not.toContain('md3-lifted');
    expect(announce).not.toHaveBeenCalled();
  });

  it('should not make handles interactive while the list is not draggable', () => {
    host.draggable.set(false);
    fixture.detectChanges();

    expect(handle(1).hasAttribute('tabindex')).toBeFalse();
    expect(handle(1).hasAttribute('role')).toBeFalse();

    press(handle(1), 'Enter');

    expect(announce).not.toHaveBeenCalled();
  });

  it('should pick an item up with Space or Enter and announce it', () => {
    const event = press(handle(2), ' ');

    expect(event.defaultPrevented).toBeTrue();
    expect(row(2).classList).toContain('md3-lifted');
    expect(messages()).toEqual(['Picked up Banana, position 2 of 5']);

    press(handle(2), 'Escape');
    press(handle(1), 'Enter');

    expect(row(1).classList).toContain('md3-lifted');
    expect(messages()[2]).toBe('Picked up Apple, position 1 of 5');
  });

  it('should ignore keys while nothing is picked up', () => {
    expect(press(handle(1), 'ArrowDown').defaultPrevented).toBeFalse();
    expect(press(handle(1), 'Escape').defaultPrevented).toBeFalse();
    expect(announce).not.toHaveBeenCalled();
  });

  it('should not let Space and Enter reach the row as a click', () => {
    const up = new KeyboardEvent('keyup', { key: ' ', bubbles: true, cancelable: true });

    handle(1).dispatchEvent(up);

    expect(up.defaultPrevented).toBeTrue();
  });

  it('should move the picked up item with the arrow keys without reordering the DOM', () => {
    press(handle(1), ' ');
    press(handle(1), 'ArrowDown');

    expect(messages()[1]).toBe('Moved to position 2 of 5');
    expect(order()).toEqual([1, 2, 3, 4, 5]);
    // The rows are as tall as their padding and height make them, not just the 40px height.
    const height = row(2).getBoundingClientRect().height;

    expect(row(1).style.transform).toContain(`${height}px`);
    expect(row(1).style.transform).not.toContain(`-${height}px`);
    expect(row(2).style.transform).toContain(`-${height}px`);
    expect(row(3).style.transform).toBe('');

    press(handle(1), 'ArrowUp');

    expect(messages()[2]).toBe('Moved to position 1 of 5');
    expect(row(1).style.transform).toBe('');
    expect(row(2).style.transform).toBe('');
  });

  it('should move to the first and last position with Home and End', () => {
    press(handle(3), ' ');
    press(handle(3), 'End');

    expect(messages()[1]).toBe('Moved to position 5 of 5');

    press(handle(3), 'Home');

    expect(messages()[2]).toBe('Moved to position 1 of 5');
  });

  it('should do nothing at the boundaries', () => {
    press(handle(1), ' ');
    press(handle(1), 'ArrowUp');
    press(handle(1), 'Home');

    expect(messages().length).toBe(1);
    expect(row(1).style.transform).toBe('');

    press(handle(1), 'Escape');
    press(handle(5), ' ');
    press(handle(5), 'ArrowDown');
    press(handle(5), 'End');

    expect(messages().length).toBe(3);
  });

  it('should emit dropped with the indices and announce when dropped', () => {
    press(handle(1), ' ');
    press(handle(1), 'ArrowDown');
    press(handle(1), 'ArrowDown');
    press(handle(1), 'Enter');

    expect(host.events.length).toBe(1);
    expect(host.events[0].previousIndex).toBe(0);
    expect(host.events[0].currentIndex).toBe(2);
    expect(messages()[3]).toBe('Dropped at position 3 of 5');
    expect(order()).toEqual([2, 3, 1, 4, 5]);
    expect(row(1).style.transform).toBe('');
    expect(row(1).classList).not.toContain('md3-lifted');
    expect(fixture.nativeElement.querySelector('md3-list').classList).not.toContain('md3-keyboard-sorting');
  });

  it('should keep focus on the handle after the rows were reordered', () => {
    handle(1).focus();
    press(handle(1), ' ');
    press(handle(1), 'ArrowDown');
    press(handle(1), ' ');
    fixture.detectChanges();
    TestBed.tick();

    expect(document.activeElement).toBe(handle(1));
  });

  it('should put the item back and emit nothing on Escape', () => {
    press(handle(2), ' ');
    press(handle(2), 'ArrowDown');

    const event = press(handle(2), 'Escape');

    expect(event.defaultPrevented).toBeTrue();
    expect(host.events.length).toBe(0);
    expect(order()).toEqual([1, 2, 3, 4, 5]);
    expect(messages()[2]).toBe('Reorder cancelled');
    expect(row(2).style.transform).toBe('');
    expect(row(3).style.transform).toBe('');
    expect(row(2).classList).not.toContain('md3-lifted');
  });

  it('should cancel when the handle loses focus', () => {
    press(handle(2), ' ');
    press(handle(2), 'ArrowDown');
    handle(2).dispatchEvent(new FocusEvent('blur'));
    fixture.detectChanges();

    expect(host.events.length).toBe(0);
    expect(messages()[2]).toBe('Reorder cancelled');
    expect(row(2).classList).not.toContain('md3-lifted');
    expect(row(3).style.transform).toBe('');
  });

  it('should cancel when the list stops being draggable', () => {
    press(handle(2), ' ');
    host.draggable.set(false);
    fixture.detectChanges();

    expect(row(2).classList).not.toContain('md3-lifted');
    expect(host.events.length).toBe(0);
  });

  it('should emit an event shaped like the one a mouse drop emits', async () => {
    const itemEl = row(1);
    const rect = itemEl.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const fire = (target: EventTarget, type: string, py: number) =>
      target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: py, button: 0, buttons: 1, detail: 1 }));

    fire(handle(1), 'mousedown', y);
    fixture.detectChanges();
    fire(document, 'mousemove', y + 10);
    fire(document, 'mousemove', y + 50);
    fixture.detectChanges();
    fire(document, 'mouseup', y + 50);
    fixture.detectChanges();

    for (let i = 0; i < 100 && host.events.length < 1; i++) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    fixture.detectChanges();

    press(handle(2), ' ');
    press(handle(2), 'ArrowDown');
    press(handle(2), ' ');

    const [mouse, keyboard] = host.events;

    expect(host.events.length).toBe(2);
    expect(Object.keys(keyboard).sort()).toEqual(Object.keys(mouse).sort());
    expect(keyboard.previousIndex).toBe(mouse.previousIndex);
    expect(keyboard.currentIndex).toBe(mouse.currentIndex);
    expect(keyboard.container).toBe(mouse.container);
    expect(keyboard.previousContainer).toBe(mouse.previousContainer);
    expect(keyboard.item instanceof CdkDrag).toBeTrue();
  });
});

describe('ListReorder messages', () => {
  it('should use the provided strings', async () => {
    await TestBed.configureTestingModule({
      imports: [KeyboardListHost],
      providers: [provideListReorderMessages({
        handleLabel: 'Neu ordnen',
        pickedUp: ({ name, position, total }) => `${name} aufgenommen, Position ${position} von ${total}`,
      })],
    }).compileComponents();

    const announce = spyOn(TestBed.inject(LiveAnnouncer), 'announce').and.resolveTo();
    const fixture = TestBed.createComponent(KeyboardListHost);

    fixture.detectChanges();

    const handle = fixture.nativeElement.querySelector('[data-handle="1"]') as HTMLElement;

    expect(handle.getAttribute('aria-label')).toBe('Neu ordnen');
    expect(handle.getAttribute('aria-roledescription')).toBe('sortable handle');

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));

    expect(announce.calls.allArgs().map((args) => args[0])).toEqual([
      'Apple aufgenommen, Position 1 von 5',
      'Moved to position 2 of 5',
    ]);
  });
});
