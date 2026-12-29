import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { disabled, form, FormField } from '@angular/forms/signals';

import { Switch } from './switch';
import { InputElement } from '@almoamendev/ngx-md3/core';

@Component({
  imports: [Switch, InputElement, FormField],
  template: `
    <md3-switch>
      <input md3-input-element type="checkbox" [formField]="field">
    </md3-switch>
  `
})
class SwitchHost {
  public disabled = signal(false);
  public model = signal(false);
  public field = form(this.model, (path) => {
    disabled(path, () => this.disabled());
  });
}

describe('Switch', () => {
  let component: Switch;
  let fixture: ComponentFixture<Switch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Switch]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Switch);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('Switch with a form field', () => {
  let fixture: ComponentFixture<SwitchHost>;
  let host: SwitchHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SwitchHost]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SwitchHost);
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
