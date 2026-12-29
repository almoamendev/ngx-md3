import { booleanAttribute, Component, computed, contentChildren, effect, ElementRef, input, model, output, signal, untracked, viewChild, ViewContainerRef } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { SelectOptions } from './select-options/select-options';
import { SelectFieldValue, SelectOption, SelectOptionValue } from './types/select-option.type';
import { IconButton } from '@almoamendev/ngx-md3/button';
import { InputElement } from '@almoamendev/ngx-md3/core';
import { IconElement, MaterialIcon } from '@almoamendev/ngx-md3/icon';
import { MenuService, MenuRef, MenuScrollStrategy } from '@almoamendev/ngx-md3/menu';
import { TextField } from '@almoamendev/ngx-md3/text-field';

@Component({
    selector: 'md3-select-field',
    imports: [
        TextField,
        IconElement,
        IconButton,
        InputElement,
        MaterialIcon,
    ],
    templateUrl: './select-field.html',
    styleUrl: './select-field.scss',
})
export class SelectField<T extends SelectFieldValue = SelectFieldValue> implements FormValueControl<T> {
    public options = input.required<SelectOption[]>();
    public multiple = input<boolean, unknown>(false, {
        transform: booleanAttribute,
    });

    /**
     * Lets the user type in the field to filter the options. While the field has focus it
     * acts as a search box; the selected options are shown again as soon as it loses focus.
     */
    public searchable = input<boolean, unknown>(false, {
        transform: booleanAttribute,
    });

    /**
     * The selected option value, or an array of them with `multiple`. Bound by `[formField]`
     * or `[(value)]`. While it is undefined, SelectOption.selected seeds the selection.
     */
    public value = model<T>(undefined as unknown as T);

    public label = input<string | null>(null, {
        alias: 'label',
    });

    /**
     * Formats the text shown in the field. The default joins the labels of the selected
     * options with a comma, so the field shows as many labels as its width allows.
     * The formatter is not called for an empty selection: the field stays empty, which keeps
     * the floating label in its place.
     */
    public displayWith = input<((selected: SelectOption[]) => string) | null>(null, {
        alias: 'display-with',
    });

    public disabled = input<boolean, unknown>(false, {
        transform: booleanAttribute,
    });
    public readonly = input<boolean, unknown>(false, {
        transform: booleanAttribute,
    });
    // Set by [formField]; the field shows an error once invalid and touched or dirty.
    public invalid = input<boolean, unknown>(false, {
        transform: booleanAttribute,
    });
    public touched = input<boolean, unknown>(false, {
        transform: booleanAttribute,
    });
    public dirty = input<boolean, unknown>(false, {
        transform: booleanAttribute,
    });
    /** Emits when the user is done with the field, which marks a bound form field as touched. */
    public touch = output<void>();

    public menuColors = input<'standard' | 'vibrant'>('standard', {
        alias: 'menu-colors',
    });
    public scrollStrategy = input<MenuScrollStrategy>(undefined, {
        alias: 'menu-scroll-strategy',
    });
    public fieldType = input<'filled' | 'outlined'>('filled', {
        alias: 'field-type',
    });

    private iconElements = contentChildren(IconElement, { descendants: true });
    public hasLeadingIcon = computed<boolean>(() => this.iconElements().some(i => i.iconType() === 'leading') ?? false);
    public hasArrowIcon = computed<boolean>(() => this.iconElements().some(i => i.iconType() === 'arrow') ?? false);

    protected isMenuOpen = signal<boolean>(false);
    private menuRef: MenuRef<SelectOptions, unknown> | null = null;
    private inputElement = viewChild(InputElement, { read: ElementRef });

    private searchQuery = signal<string>('');
    private isInputFocused = signal<boolean>(false);

    protected showError = computed<boolean>(() => this.invalid() && (this.touched() || this.dirty()));

    /** Selection is kept by value so it survives options arriving or being replaced later. */
    private selectedValues = computed<SelectOptionValue[]>(() => {
        const value = this.value();
        if (value !== undefined) {
            return this.normalizeValues(value);
        }

        const seeded = this.options().filter((option) => option.selected).map((option) => option.value);
        return this.normalizeValues(seeded);
    });

    public selectedOptions = computed<SelectOption[]>(() => {
        const values = this.selectedValues();
        return this.options().filter((option) => values.includes(option.value));
    });

    public selectedText = computed<string | null>(() => {
        const selected = this.selectedOptions();
        if (selected.length == 0) {
            return null;
        }

        const format = this.displayWith();
        if (format) {
            return format(selected);
        }

        return selected.map((option) => option.label).join(', ');
    });

    /** True while the field acts as a search box instead of showing the selection. */
    public isSearching = computed<boolean>(() => this.searchable() && !this.disabled() && this.isInputFocused());

    /** What the input element shows: the search query while searching, the selection otherwise. */
    public displayText = computed<string | null>(() => this.isSearching() ? this.searchQuery() : this.selectedText());

    /**
     * Each option paired with the text the search runs against. It is rebuilt only when the
     * options array changes, so typing does not normalize the same text again and again.
     * The fields are joined with a character the query can never contain, which stops a query
     * from matching across two fields.
     */
    private searchIndex = computed<{ option: SelectOption, text: string }[]>(() => {
        return this.options().map((option) => ({
            option,
            text: [option.label, String(option.value), option.supportingText, option.trailingText]
                .filter((field): field is string => !!field)
                .map((field) => this.normalizeSearchText(field))
                .join('\u0000'),
        }));
    });

    /** The options the menu shows. Options that do not match the query are hidden. */
    public filteredOptions = computed<SelectOption[]>(() => {
        const query = this.normalizeSearchText(this.searchQuery());
        if (!this.searchable() || query.length == 0) {
            return this.options();
        }

        return this.searchIndex()
            .filter((entry) => entry.text.includes(query))
            .map((entry) => entry.option);
    });

    constructor(
        private menuService: MenuService,
        private viewContainerRef: ViewContainerRef,
    ) {
        // Mirrors the selection back onto SelectOption.selected so the menu renders it.
        effect(() => {
            const values = this.selectedValues();

            for (const option of this.options()) {
                option.selected = values.includes(option.value);
            }
        });

        effect(() => {
            const isOpen = this.isMenuOpen();

            untracked(() => {
                if (isOpen) {
                    this.openSelectOptions();
                    return;
                }

                this.menuRef?.close();
                this.menuRef = null;
                this.searchQuery.set('');
            });
        });

        // Keeps an open menu in step with the query. The menu binds its inputs once, at open.
        effect(() => {
            const filtered = this.filteredOptions();

            untracked(() => this.menuRef?.componentInstance?.visibleOptions.set(filtered));
        });
    }

    // Search

    public onSearchFocus(): void {
        this.isInputFocused.set(true);
    }

    public onSearchBlur(): void {
        this.isInputFocused.set(false);
        this.searchQuery.set('');
    }

    public onSearchInput(event: Event): void {
        if (!this.searchable()) {
            return;
        }

        this.searchQuery.set((event.target as HTMLInputElement).value);
        this.openMenu();
    }

    /** Lower-cases the text and removes everything that is not a letter or a digit. */
    private normalizeSearchText(text: string): string {
        return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
    }

    // Menu

    /** Lets a bound form focus the field. */
    public focus(options?: FocusOptions): void {
        this.inputElement()?.nativeElement.focus(options);
    }

    public openMenu() {
        if (this.disabled() || this.readonly()) {
            return;
        }

        this.isMenuOpen.set(true);
    }

    public closeMenu() {
        this.isMenuOpen.set(false);
    }

    public toggleMenu() {
        if (this.disabled() || this.readonly()) {
            return;
        }

        this.isMenuOpen.update(current => !current);
    }

    private openSelectOptions() {
        this.menuRef = this.menuService.open(SelectOptions, {
            data: {
                options: this.options(),
                multiple: this.multiple(),
            },
            bindDataToInputs: true,
            menuColors: this.menuColors(),
            origin: this.inputElement(),
            xPosition: 'start',
            yPosition: 'below',
            overlapTrigger: false,
            // The options sit right under the field, so they match its size.
            scale: 'inherit',
            scrollStrategy: this.scrollStrategy(),
            viewContainerRef: this.viewContainerRef,
        });

        this.menuRef.componentInstance?.visibleOptions.set(this.filteredOptions());
        this.menuRef.componentInstance?.selectionChange.subscribe((values) => this.selectValues(values));

        this.menuRef.afterClosed().subscribe(() => {
            this.isMenuOpen.set(false);
            this.touch.emit();
        });
    }

    // Selection

    private selectValues(values: SelectOptionValue[]): void {
        const next = this.normalizeValues(values);
        const current = untracked(this.selectedValues);

        if (next.length !== current.length || next.some((value, index) => value !== current[index])) {
            this.value.set((this.multiple() ? next : next[0] ?? null) as T);
        }

        if (!this.multiple()) {
            this.closeMenu();
        }
    }

    /**
     * Accepts whatever the value holds and reduces it to the option values this field can show:
     * a single value for single selection, a de-duplicated list for multiple selection.
     */
    private normalizeValues(value: unknown): SelectOptionValue[] {
        const values = (Array.isArray(value) ? value : [value])
            .filter((item): item is SelectOptionValue => typeof item === 'string' || typeof item === 'number');

        const unique = [...new Set(values)];

        return this.multiple() ? unique : unique.slice(0, 1);
    }
}
