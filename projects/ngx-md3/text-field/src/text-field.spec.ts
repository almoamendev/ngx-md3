import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';

import { TextField } from './text-field';
import { SupportingText } from './supporting-text';
import { InputElement } from '@almoamendev/ngx-md3/core';

@Component({
    imports: [TextField, InputElement, SupportingText, FormField],
    template: `
        <md3-text-field label="Name">
            <input md3-input-element type="text" [formField]="field">
            <span md3-supporting-text>Required</span>
        </md3-text-field>
    `,
})
class ControlHost {
    model = signal('');
    field = form(this.model, (path) => {
        required(path);
    });
}

@Component({
    imports: [TextField, InputElement, SupportingText],
    template: `
        <md3-text-field label="Name">
            <input md3-input-element type="text">
            <span md3-supporting-text>Required</span>
        </md3-text-field>
    `,
})
class NativeInputHost { }

@Component({
    imports: [TextField, InputElement],
    template: `
        <md3-text-field label="Name" [input-counter]="10">
            <input md3-input-element type="text">
        </md3-text-field>
    `,
})
class CounterHost { }

@Component({
    imports: [TextField, InputElement, FormField],
    template: `
        <md3-text-field label="Name" [input-counter]="10">
            <input md3-input-element type="text" [formField]="field">
        </md3-text-field>
    `,
})
class ModelCounterHost {
    model = signal('');
    field = form(this.model);
}

describe('TextField', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                ControlHost,
                NativeInputHost,
                CounterHost,
                ModelCounterHost,
            ],
        }).compileComponents();
    });

    it('should create', () => {
        const fixture = TestBed.createComponent(NativeInputHost);
        fixture.detectChanges();

        expect(getTextField(fixture)).toBeTruthy();
    });

    it('should not show an error for an invalid form field before it is touched or dirty', () => {
        const fixture = TestBed.createComponent(ControlHost);
        fixture.detectChanges();

        expect(getTextField(fixture).inputError()).toBeFalse();
        expect(getInput(fixture).getAttribute('aria-invalid')).toBe('false');
        expect(getSupportingText(fixture).classList).not.toContain('md3-has-error');
    });

    it('should show an error when an invalid form field is touched', () => {
        const fixture = TestBed.createComponent(ControlHost);
        fixture.detectChanges();

        fixture.componentInstance.field().markAsTouched();
        fixture.detectChanges();

        expect(getTextField(fixture).inputError()).toBeTrue();
        expect(getInput(fixture).getAttribute('aria-invalid')).toBe('true');
        expect(getSupportingText(fixture).classList).toContain('md3-has-error');
    });

    it('should clear the error when the form field becomes valid', () => {
        const fixture = TestBed.createComponent(ControlHost);
        fixture.detectChanges();

        fixture.componentInstance.field().markAsTouched();
        fixture.detectChanges();

        fixture.componentInstance.model.set('Ada');
        fixture.detectChanges();

        expect(getTextField(fixture).inputError()).toBeFalse();
        expect(getInput(fixture).getAttribute('aria-invalid')).toBe('false');
        expect(getSupportingText(fixture).classList).not.toContain('md3-has-error');
    });

    it('should react to native input validity changes', () => {
        const fixture = TestBed.createComponent(NativeInputHost);
        fixture.detectChanges();
        const input = getInput(fixture);

        input.required = true;
        input.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(getTextField(fixture).inputError()).toBeTrue();
        expect(input.getAttribute('aria-invalid')).toBe('true');

        input.value = 'Ada';
        input.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(getTextField(fixture).inputError()).toBeFalse();
        expect(input.getAttribute('aria-invalid')).toBe('false');
    });

    it('should react to aria-invalid changes on native inputs', async () => {
        const fixture = TestBed.createComponent(NativeInputHost);
        fixture.detectChanges();
        const input = getInput(fixture);

        input.setAttribute('aria-invalid', 'true');
        await fixture.whenStable();
        fixture.detectChanges();

        expect(getTextField(fixture).inputError()).toBeTrue();
        expect(getSupportingText(fixture).classList).toContain('md3-has-error');
    });

    it('should update the input counter when the value changes', () => {
        const fixture = TestBed.createComponent(CounterHost);
        fixture.detectChanges();
        const input = getInput(fixture);

        input.value = 'Ada';
        input.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(getCounter(fixture).textContent?.trim()).toBe('3/10');
    });

    it('should update the input counter when the model changes', async () => {
        const fixture = TestBed.createComponent(ModelCounterHost);
        await fixture.whenStable();

        fixture.componentInstance.model.set('Grace');
        await fixture.whenStable();

        expect(getCounter(fixture).textContent?.trim()).toBe('5/10');
    });
});

function getTextField<T>(fixture: ComponentFixture<T>): TextField {
    return fixture.debugElement.query(By.directive(TextField)).componentInstance;
}

function getInput<T>(fixture: ComponentFixture<T>): HTMLInputElement {
    return fixture.nativeElement.querySelector('input');
}

function getSupportingText<T>(fixture: ComponentFixture<T>): HTMLElement {
    return fixture.nativeElement.querySelector('.md3-supporting-text-container');
}

function getCounter<T>(fixture: ComponentFixture<T>): HTMLElement {
    return fixture.nativeElement.querySelector('.md3-text-input-counter');
}
