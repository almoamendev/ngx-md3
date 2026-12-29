import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { disabled, form, FormField } from '@angular/forms/signals';

import { RadioButton } from './radio-button';
import { InputElement } from '@almoamendev/ngx-md3/core';

@Component({
  imports: [RadioButton, InputElement, FormField],
  template: `
    <md3-radio-button>
      <input md3-input-element type="radio" value="option" [formField]="field">
    </md3-radio-button>
  `
})
class RadioButtonHost {
  public disabled = signal(false);
  public model = signal('option');
  public field = form(this.model, (path) => {
    disabled(path, () => this.disabled());
  });
}

describe('RadioButton', () => {
  let component: RadioButton;
  let fixture: ComponentFixture<RadioButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioButton]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RadioButton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('RadioButton with a form field', () => {
  let fixture: ComponentFixture<RadioButtonHost>;
  let host: RadioButtonHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioButtonHost]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RadioButtonHost);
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
});
