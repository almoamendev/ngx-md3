import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { disabled, form, FormField } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';

import { Slider } from './slider';
import { InputElement } from '@almoamendev/ngx-md3/core';

@Component({
  imports: [Slider, InputElement, FormField],
  template: `
    <md3-slider>
      <input md3-input-element type="range" [formField]="field">
    </md3-slider>
  `
})
class SliderHost {
  public disabled = signal(false);
  public model = signal(25);
  public field = form(this.model, (path) => {
    disabled(path, () => this.disabled());
  });
}

describe('Slider', () => {
  let component: Slider;
  let fixture: ComponentFixture<Slider>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Slider]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Slider);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('Slider with a form field', () => {
  let fixture: ComponentFixture<SliderHost>;
  let host: SliderHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SliderHost]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SliderHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should sync projected input value from the form field', () => {
    const slider = fixture.debugElement.query(By.directive(Slider)).componentInstance as Slider;
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    expect(slider.value()).toBe(25);
    expect(input.valueAsNumber).toBe(25);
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

@Component({
  imports: [Slider, InputElement],
  template: `
    <md3-slider>
      <input md3-input-element type="range" min="0" [max]="max()" [value]="value()">
    </md3-slider>
  `
})
class PlainSliderHost {
  public value = signal(20);
  public max = signal(100);
}

describe('Slider with plain input', () => {
  let fixture: ComponentFixture<PlainSliderHost>;
  let host: PlainSliderHost;
  let slider: Slider;
  let input: HTMLInputElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlainSliderHost]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlainSliderHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
    slider = fixture.debugElement.query(By.directive(Slider)).componentInstance as Slider;
    input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
  });

  const flush = () => new Promise((resolve) => setTimeout(resolve));

  it('should follow a value binding change', async () => {
    expect(slider.value()).toBe(20);

    host.value.set(60);
    fixture.detectChanges();
    await flush();

    expect(slider.value()).toBe(60);
    expect(slider.progress()).toBe(60);
  });

  it('should follow direct value assignment and stepUp', async () => {
    input.value = '35';
    await flush();
    expect(slider.value()).toBe(35);
    expect(input.value).toBe('35');

    input.stepUp(5);
    await flush();
    expect(slider.value()).toBe(40);
  });

  it('should follow a max binding change', async () => {
    host.value.set(50);
    fixture.detectChanges();
    host.max.set(200);
    fixture.detectChanges();
    await flush();

    expect(slider.max()).toBe(200);
    expect(slider.progress()).toBe(25);
  });
});
