import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { disabled, form, FormField } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';

import { Checkbox } from './checkbox';
import { InputElement } from '@almoamendev/ngx-md3/core';

@Component({
  imports: [Checkbox, InputElement, FormField],
  template: `
    <md3-checkbox>
      <input md3-input-element type="checkbox" [formField]="field">
    </md3-checkbox>
  `
})
class CheckboxHost {
  public disabled = signal(false);
  public model = signal<boolean | null>(false);
  public field = form(this.model, (path) => {
    disabled(path, () => this.disabled());
  });
}

describe('Checkbox', () => {
  let component: Checkbox;
  let fixture: ComponentFixture<Checkbox>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Checkbox]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Checkbox);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('Checkbox with a form field', () => {
  let fixture: ComponentFixture<CheckboxHost>;
  let host: CheckboxHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckboxHost]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CheckboxHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should sync projected input disabled state from the form field', () => {
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    expect(input.disabled).toBeFalse();

    host.disabled.set(true);
    fixture.detectChanges();

    expect(input.disabled).toBeTrue();

    host.disabled.set(false);
    fixture.detectChanges();

    expect(input.disabled).toBeFalse();
  });

  it('should follow the field value, including indeterminate', () => {
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const checkbox = fixture.debugElement.query(By.directive(Checkbox)).componentInstance as Checkbox;

    input.click();
    fixture.detectChanges();
    expect(host.model()).toBeTrue();
    expect(checkbox.state()).toBeTrue();

    host.model.set(null);
    fixture.detectChanges();
    expect(input.indeterminate).toBeTrue();
    expect(checkbox.state()).toBeNull();
  });
});
