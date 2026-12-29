import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { disabled, form, FormField, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';

import { SelectField } from './select-field';
import { SelectOption } from './types/select-option.type';

function people(): SelectOption[] {
    return [
        { value: 'ada', label: 'Ada' },
        { value: 'alan', label: 'Alan' },
        { value: 'grace', label: 'Grace' },
    ];
}

@Component({
    imports: [SelectField, FormField],
    template: `<md3-select-field [options]="options" [formField]="field"></md3-select-field>`,
})
class FieldHost {
    options = people();
    disabled = signal(false);
    model = signal<string | null>('alan');
    field = form(this.model, (path) => {
        required(path);
        disabled(path, () => this.disabled());
    });
}

@Component({
    imports: [SelectField, FormField],
    template: `<md3-select-field [options]="options" multiple [formField]="field"></md3-select-field>`,
})
class MultipleHost {
    options = people();
    model = signal<string[]>(['ada', 'grace']);
    field = form(this.model);
}

@Component({
    imports: [SelectField, FormField],
    template: `
        <md3-select-field [options]="options" multiple [display-with]="format"
            [formField]="field"></md3-select-field>
    `,
})
class DisplayWithHost {
    options = people();
    model = signal<string[]>(['ada', 'grace']);
    field = form(this.model);

    format = (selected: SelectOption[]): string =>
        selected[0].label + (selected.length > 1 ? ` (+${selected.length - 1})` : '');
}

@Component({
    imports: [SelectField],
    template: `<md3-select-field [options]="options" [(value)]="selected"></md3-select-field>`,
})
class ValueBindingHost {
    options = people();
    selected = signal<string | null>('ada');
}

@Component({
    imports: [SelectField],
    template: `<md3-select-field searchable [options]="options"></md3-select-field>`,
})
class SearchableHost {
    options: SelectOption[] = [
        { value: 'ak', label: 'AK', supportingText: 'Alaska', selected: true },
        { value: 'ny', label: 'NY', supportingText: 'New York', trailingText: 'East coast' },
        { value: 12, label: 'Twelve' },
    ];
}

@Component({
    imports: [SelectField],
    template: `<md3-select-field [options]="options"></md3-select-field>`,
})
class StandaloneHost {
    options: SelectOption[] = [
        { value: 'ada', label: 'Ada' },
        { value: 'alan', label: 'Alan', selected: true },
    ];
}

describe('SelectField', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                FieldHost,
                MultipleHost,
                DisplayWithHost,
                ValueBindingHost,
                SearchableHost,
                StandaloneHost,
            ],
        }).compileComponents();
    });

    it('should create', () => {
        const fixture = TestBed.createComponent(StandaloneHost);
        fixture.detectChanges();

        expect(getSelectField(fixture)).toBeTruthy();
    });

    it('should seed the selection from SelectOption.selected without a bound value', () => {
        const fixture = TestBed.createComponent(StandaloneHost);
        fixture.detectChanges();

        expect(getInput(fixture).value).toBe('Alan');
    });

    it('should display the initial value of a [formField]', () => {
        const fixture = TestBed.createComponent(FieldHost);
        fixture.detectChanges();

        expect(getInput(fixture).value).toBe('Alan');
        expect(getSelectField(fixture).selectedOptions().map(o => o.value)).toEqual(['alan']);
    });

    it('should follow later model changes', () => {
        const fixture = TestBed.createComponent(FieldHost);
        fixture.detectChanges();

        fixture.componentInstance.model.set('grace');
        fixture.detectChanges();

        expect(getInput(fixture).value).toBe('Grace');

        fixture.componentInstance.model.set(null);
        fixture.detectChanges();

        expect(getInput(fixture).value).toBe('');
    });

    it('should let the model override SelectOption.selected', () => {
        const fixture = TestBed.createComponent(FieldHost);
        fixture.componentInstance.options = [
            { value: 'ada', label: 'Ada', selected: true },
            { value: 'alan', label: 'Alan' },
        ];
        fixture.componentInstance.model.set('alan');
        fixture.detectChanges();

        expect(getInput(fixture).value).toBe('Alan');
        expect(fixture.componentInstance.options[0].selected).toBeFalse();
    });

    it('should join the labels of a multiple selection', () => {
        const fixture = TestBed.createComponent(MultipleHost);
        fixture.detectChanges();

        expect(getInput(fixture).value).toBe('Ada, Grace');
        expect(getSelectField(fixture).selectedOptions().map(o => o.value)).toEqual(['ada', 'grace']);
    });

    it('should format the displayed text with display-with', () => {
        const fixture = TestBed.createComponent(DisplayWithHost);
        fixture.detectChanges();

        expect(getInput(fixture).value).toBe('Ada (+1)');
    });

    it('should not call display-with for an empty selection', () => {
        const fixture = TestBed.createComponent(DisplayWithHost);
        let calls = 0;
        const format = fixture.componentInstance.format;
        fixture.componentInstance.format = (selected) => {
            calls++;
            return format(selected);
        };
        fixture.componentInstance.model.set([]);
        fixture.detectChanges();

        expect(getInput(fixture).value).toBe('');
        expect(calls).toBe(0);
    });

    it('should keep a single selection when the model holds an array', () => {
        const fixture = TestBed.createComponent(FieldHost);
        fixture.detectChanges();

        fixture.componentInstance.model.set(['alan', 'grace'] as unknown as string);
        fixture.detectChanges();

        expect(getInput(fixture).value).toBe('Alan');
    });

    it('should disable the field when the form field is disabled', () => {
        const fixture = TestBed.createComponent(FieldHost);
        fixture.detectChanges();

        fixture.componentInstance.disabled.set(true);
        fixture.detectChanges();

        expect(getSelectField(fixture).disabled()).toBeTrue();
        expect(getInput(fixture).disabled).toBeTrue();

        fixture.componentInstance.disabled.set(false);
        fixture.detectChanges();

        expect(getSelectField(fixture).disabled()).toBeFalse();
        expect(getInput(fixture).disabled).toBeFalse();
    });

    it('should not open the menu while disabled', () => {
        const fixture = TestBed.createComponent(FieldHost);
        fixture.detectChanges();

        fixture.componentInstance.disabled.set(true);
        fixture.detectChanges();

        getSelectField(fixture).openMenu();
        fixture.detectChanges();

        expect(document.querySelector('md3-select-options')).toBeNull();
    });

    it('should forward the form field error state to the field', () => {
        const fixture = TestBed.createComponent(FieldHost);
        fixture.componentInstance.model.set(null);
        fixture.detectChanges();

        expect(getSupportingText(fixture).classList).not.toContain('md3-has-error');

        fixture.componentInstance.field().markAsTouched();
        fixture.detectChanges();

        expect(getSupportingText(fixture).classList).toContain('md3-has-error');
    });

    it('should keep the input read-only unless the field is searchable', () => {
        const plain = TestBed.createComponent(StandaloneHost);
        plain.detectChanges();
        expect(getInput(plain).readOnly).toBeTrue();

        const searchable = TestBed.createComponent(SearchableHost);
        searchable.detectChanges();
        expect(getInput(searchable).readOnly).toBeFalse();
    });

    it('should show the query while focused and the selection after', () => {
        const fixture = TestBed.createComponent(SearchableHost);
        fixture.detectChanges();
        const input = getInput(fixture);

        expect(input.value).toBe('AK');

        search(fixture, 'new');
        expect(input.value).toBe('new');

        input.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(input.value).toBe('AK');
        expect(getSelectField(fixture).filteredOptions().length).toBe(3);
    });

    it('should match the label, the value, the supporting text and the trailing text', () => {
        const fixture = TestBed.createComponent(SearchableHost);
        fixture.detectChanges();

        search(fixture, 'twe');
        expect(matched(fixture)).toEqual(['Twelve']);

        search(fixture, '12');
        expect(matched(fixture)).toEqual(['Twelve']);

        search(fixture, 'alaska');
        expect(matched(fixture)).toEqual(['AK']);

        search(fixture, 'coast');
        expect(matched(fixture)).toEqual(['NY']);
    });

    it('should ignore case, spaces and punctuation', () => {
        const fixture = TestBed.createComponent(SearchableHost);
        fixture.detectChanges();

        search(fixture, 'NEWYORK');
        expect(matched(fixture)).toEqual(['NY']);

        search(fixture, '  new   york ');
        expect(matched(fixture)).toEqual(['NY']);

        search(fixture, 'east-coast!');
        expect(matched(fixture)).toEqual(['NY']);
    });

    it('should not match across two fields of the same option', () => {
        const fixture = TestBed.createComponent(SearchableHost);
        fixture.detectChanges();

        // 'NY' + 'New York' must not read as one text
        search(fixture, 'nynew');
        expect(matched(fixture)).toEqual([]);
    });

    it('should show every option again once the query is empty', () => {
        const fixture = TestBed.createComponent(SearchableHost);
        fixture.detectChanges();

        search(fixture, 'zz');
        expect(matched(fixture)).toEqual([]);

        search(fixture, '');
        expect(matched(fixture)).toEqual(['AK', 'NY', 'Twelve']);
    });

    it('should close the menu after an option is selected in single selection mode', () => {
        const fixture = TestBed.createComponent(FieldHost);
        fixture.detectChanges();

        const field = getSelectField(fixture);
        field.openMenu();
        fixture.detectChanges();

        menuItems()[2].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.model()).toBe('grace');
        expect(field['isMenuOpen']()).toBeFalse();
    });

    it('should close the menu when the selected option is clicked again in single selection mode', () => {
        const fixture = TestBed.createComponent(FieldHost);
        fixture.detectChanges();

        const field = getSelectField(fixture);
        field.openMenu();
        fixture.detectChanges();

        menuItems()[1].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.model()).toBe('alan');
        expect(getInput(fixture).value).toBe('Alan');
        expect(field['isMenuOpen']()).toBeFalse();
    });

    it('should keep the menu open after an option is selected in multiple selection mode', () => {
        const fixture = TestBed.createComponent(MultipleHost);
        fixture.detectChanges();

        const field = getSelectField(fixture);
        field.openMenu();
        fixture.detectChanges();

        menuItems()[1].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.model()).toEqual(['ada', 'alan', 'grace']);
        expect(field['isMenuOpen']()).toBeTrue();
    });

    it('should sync a [(value)] binding both ways', () => {
        const fixture = TestBed.createComponent(ValueBindingHost);
        fixture.detectChanges();

        expect(getInput(fixture).value).toBe('Ada');

        fixture.componentInstance.selected.set('grace');
        fixture.detectChanges();
        expect(getInput(fixture).value).toBe('Grace');

        getSelectField(fixture).openMenu();
        fixture.detectChanges();
        menuItems()[1].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.selected()).toBe('alan');
    });

    it('should mark the form field touched and dirty when a selection is made', async () => {
        const fixture = TestBed.createComponent(FieldHost);
        await fixture.whenStable();

        getSelectField(fixture).openMenu();
        await fixture.whenStable();
        menuItems()[2].click();
        await fixture.whenStable();
        // The menu reports closing once its exit animation is done.
        await new Promise((resolve) => setTimeout(resolve, 600));

        expect(fixture.componentInstance.field().dirty()).toBeTrue();
        expect(fixture.componentInstance.field().touched()).toBeTrue();
    });
});

function search<T>(fixture: ComponentFixture<T>, text: string): void {
    const input = getInput(fixture);

    input.dispatchEvent(new Event('focus'));
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
}

function matched<T>(fixture: ComponentFixture<T>): string[] {
    return getSelectField(fixture).filteredOptions().map((option) => option.label);
}

function menuItems(): HTMLElement[] {
    return Array.from(document.querySelectorAll('md3-select-options [md3-menu-item]'));
}

function getSelectField<T>(fixture: ComponentFixture<T>): SelectField {
    return fixture.debugElement.query(By.directive(SelectField)).componentInstance;
}

function getInput<T>(fixture: ComponentFixture<T>): HTMLInputElement {
    return fixture.nativeElement.querySelector('input');
}

function getSupportingText<T>(fixture: ComponentFixture<T>): HTMLElement {
    return fixture.nativeElement.querySelector('.md3-supporting-text-container');
}
