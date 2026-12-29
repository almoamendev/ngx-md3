import { Component, signal, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { disabled, form, FormField } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';

import { Slider } from './slider';
import { SliderOrientation } from './types/slider-orientation.type';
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

@Component({
  imports: [Slider, InputElement],
  template: `
    <md3-slider style="width: 208px" show-value-label show-stops [centered]="centered()"
      [orientation]="orientation()">
      <input md3-input-element type="range" min="0" max="100" step="25" value="50">
    </md3-slider>
  `
})
class InteractiveSliderHost {
  public centered = signal(false);
  public orientation = signal<SliderOrientation>('horizontal');
}

@Component({
  imports: [Slider, InputElement],
  template: `
    <md3-slider style="width: 204px">
      <input md3-input-element type="range" value="20">
      <input md3-input-element type="range" value="70">
    </md3-slider>
  `
})
class RangeSliderHost { }

const frame = () => new Promise((resolve) => setTimeout(resolve, 50));

async function render<T>(type: Type<T>) {
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  await frame();
  fixture.detectChanges();

  const element = fixture.nativeElement.querySelector('md3-slider') as HTMLElement;
  const inputs = Array.from(element.querySelectorAll('input'));
  const track = element.querySelector('.md3-slider-track') as HTMLElement;

  const pointer = async (name: string, fraction: number, pointerType = 'mouse', cross = 0) => {
    const rect = track.getBoundingClientRect();
    element.dispatchEvent(new PointerEvent(name, {
      pointerId: 1,
      pointerType,
      button: 0,
      bubbles: true,
      cancelable: true,
      clientX: rect.left + rect.width * fraction,
      clientY: rect.top + rect.height / 2 + cross,
    }));
    await frame();
    fixture.detectChanges();
  };

  return { fixture, element, inputs, pointer };
}

describe('Slider pointer input', () => {
  const pressed = (element: HTMLElement) =>
    element.querySelectorAll('.md3-slider-handle.md3-pressed').length;

  it('should move to a pressed position, snapped to the step, and emit events', async () => {
    const { inputs, pointer } = await render(InteractiveSliderHost);
    const events: string[] = [];
    inputs[0].addEventListener('input', () => events.push('input'));
    inputs[0].addEventListener('change', () => events.push('change'));

    await pointer('pointerdown', 0.8);
    await pointer('pointerup', 0.8);

    expect(inputs[0].value).toBe('75');
    expect(events).toEqual(['input', 'change']);
  });

  it('should show the value label as soon as a finger touches it', async () => {
    const { element, inputs, pointer } = await render(InteractiveSliderHost);

    await pointer('pointerdown', 0.9, 'touch');

    expect(pressed(element)).toBe(1);
    expect(inputs[0].value).toBe('50');

    await pointer('pointerup', 0.9, 'touch');
    expect(inputs[0].value).toBe('100');
  });

  it('should keep its value when the browser takes a touch over to scroll', async () => {
    const { inputs, pointer } = await render(InteractiveSliderHost);

    await pointer('pointerdown', 0.9, 'touch');
    await pointer('pointermove', 0.9, 'touch', 40);
    await pointer('pointercancel', 0.9, 'touch', 40);

    expect(inputs[0].value).toBe('50');
  });

  it('should draw a stop for each step, away from the handle', async () => {
    const { element } = await render(InteractiveSliderHost);

    expect(element.querySelectorAll('.md3-stop').length).toBe(4);
    expect(element.querySelectorAll('.md3-stop-active').length).toBe(2);
  });

  it('should start the active track of a centered slider in the middle', async () => {
    const { fixture, element } = await render(InteractiveSliderHost);
    fixture.componentInstance.centered.set(true);
    fixture.detectChanges();

    const active = element.querySelector('.md3-active-track') as HTMLElement;

    expect(active.style.getPropertyValue('--length')).toBe('0px');
  });

  it('should fill a vertical slider from the bottom', async () => {
    const { fixture, element, inputs } = await render(InteractiveSliderHost);
    fixture.componentInstance.orientation.set('vertical');
    fixture.detectChanges();
    await frame();

    const track = element.querySelector('.md3-slider-track')!.getBoundingClientRect();
    const active = element.querySelector('.md3-active-track')!.getBoundingClientRect();

    expect(track.height).toBeGreaterThan(track.width);
    expect(Math.round(active.bottom)).toBe(Math.round(track.bottom));
    expect(inputs[0].getAttribute('aria-orientation')).toBe('vertical');
  });

  it('should move the closest handle of a range slider without crossing the other', async () => {
    const { inputs, pointer } = await render(RangeSliderHost);

    await pointer('pointerdown', 0.3);
    await pointer('pointermove', 0.9);
    await pointer('pointerup', 0.9);

    expect(inputs[0].value).toBe('70');
    expect(inputs[1].value).toBe('70');
  });
});
