import { ComponentRef, inject, Injectable, Injector, Type } from '@angular/core';
import { CdkPortalOutlet, ComponentPortal } from '@angular/cdk/portal';
import { SideSheetStack } from './side-sheet/side-sheet-stack';
import {
    SIDE_SHEET_COMPONENT,
    SIDE_SHEET_CONFIG,
    SIDE_SHEET_DATA,
    SideSheetRef,
} from './side-sheet/side-sheet-ref';
import { SideSheetConfig, SideSheetSide, SideSheetType } from './interfaces/side-sheet-config.interface';
import { applyScale, SheetOutletRegistry, SheetHost, SheetOutletLevel, SheetOutletOptions } from '@almoamendev/ngx-md3/core';

interface ResolvedSideSheetConfig<D = unknown> extends SideSheetConfig<D> {
    data: D | undefined;
    bindDataToInputs: boolean;
    side: SideSheetSide;
    type: SideSheetType;
    inset: boolean;
    divider: boolean;
    closeExisting: boolean;
    host: SheetHost;
    injector: Injector;
}

interface SideSheetOutletState<T = unknown, R = unknown> {
    outlet: CdkPortalOutlet;
    /** Whether new sheets can open here. False while the outlet is in a hidden dialog. */
    isAvailable: () => boolean;
    level: SheetOutletLevel;
    stackComponentRef: ComponentRef<SideSheetStack>;
    refs: SideSheetRef<T, R>[];
}

@Injectable({
    providedIn: 'root',
})
export class SheetsService {
    private readonly injector = inject(Injector);

    /**
     * Outlets registered per side, from the page scaffold up to whatever took
     * them over last. Sheets open in the highest outlet that is available, so a
     * full screen dialog hosts them while it is up, and gives them back when it
     * is hidden or closes. A sheet opened with `host: 'page'` skips the dialog
     * outlets and goes to the highest page outlet instead.
     */
    private readonly states = new Map<SideSheetSide, SideSheetOutletState[]>();

    constructor() {
        // Scaffolds register their outlets with the registry, which hands them over here, so
        // the scaffold does not load this service.
        const registry = inject(SheetOutletRegistry);

        for (const side of ['start', 'end'] as const) {
            registry.connect(side, {
                register: (outlet, options) => this.registerSideSheetOutlet(side, outlet, options),
                unregister: (outlet) => this.unregisterSideSheetOutlet(side, outlet),
            });
        }
    }

    public registerSideSheetOutlet(
        side: SideSheetSide,
        outlet: CdkPortalOutlet,
        options: SheetOutletOptions = {},
    ): void {
        const stack = this.getOutletStack(side);

        if (stack.some((state) => state.outlet === outlet)) {
            return;
        }

        if (outlet.hasAttached()) {
            outlet.detach();
        }

        const stackPortal = new ComponentPortal(SideSheetStack, null, this.injector);
        const stackComponentRef = outlet.attachComponentPortal(stackPortal);

        stack.push({
            outlet,
            isAvailable: options.isAvailable ?? (() => true),
            level: options.level ?? 'page',
            stackComponentRef,
            refs: [],
        });
    }

    public unregisterSideSheetOutlet(side: SideSheetSide, outlet: CdkPortalOutlet): void {
        const stack = this.states.get(side);
        const index = stack?.findIndex((state) => state.outlet === outlet) ?? -1;

        if (!stack || index === -1) {
            return;
        }

        // Sheets opened in this outlet go with it, and the outlet underneath
        // becomes the one new sheets open in.
        this.disposeOutletState(stack[index]);
        stack.splice(index, 1);

        if (stack.length === 0) {
            this.states.delete(side);
        }
    }

    public openSideSheet<T = unknown, D = unknown, R = unknown>(
        component: Type<T>,
        config: SideSheetConfig<D> = {},
    ): SideSheetRef<T, R> {
        const sheetConfig = this.mergeConfig(config);
        const state = this.activeState(sheetConfig.side, sheetConfig.host);

        if (!state) {
            const kind = sheetConfig.host === 'page' ? 'page ' : '';

            throw new Error(`No available ${kind}${sheetConfig.side} side sheet outlet is registered.`);
        }

        if (sheetConfig.closeExisting) {
            this.disposeSideSheetRefs(state);
        } else {
            this.getVisibleRef(state)?.hide();
        }

        const sheetRef = new SideSheetRef<T, R>(
            sheetConfig.side,
            () => this.removeSideSheetRef(state, sheetRef as SideSheetRef),
        );
        const injector = this.createInjector(component, sheetConfig, sheetRef);
        const { sheetComponentRef, contentComponentRef } = state.stackComponentRef.instance.createSheet(
            component,
            injector,
        );

        applyScale(sheetComponentRef.location.nativeElement, sheetConfig.scale);
        sheetRef.attachSheetComponentRef(sheetComponentRef);
        this.bindDataToInputs(contentComponentRef, sheetConfig);
        sheetRef.componentInstance = contentComponentRef.instance;
        state.refs.push(sheetRef as SideSheetRef);

        return sheetRef;
    }

    /** Closes the visible sheet on `side` in the scaffold `host` names. */
    public closeSideSheet<R = unknown>(
        side: SideSheetSide = 'end',
        result?: R,
        host: SheetHost = 'current',
    ): void {
        this.getVisibleRef(this.activeState(side, host))?.close(result);
    }

    /**
     * Outlet that new sheets open in: the last registered one that is available, and for
     * `'page'`, the last one a page scaffold registered.
     */
    private activeState(side: SideSheetSide, host: SheetHost = 'current'): SideSheetOutletState | undefined {
        const stack = this.states.get(side) ?? [];

        for (let index = stack.length - 1; index >= 0; index--) {
            const state = stack[index];

            if ((host === 'current' || state.level === 'page') && state.isAvailable()) {
                return state;
            }
        }

        return undefined;
    }

    private getOutletStack(side: SideSheetSide): SideSheetOutletState[] {
        const stack = this.states.get(side) ?? [];

        if (!this.states.has(side)) {
            this.states.set(side, stack);
        }

        return stack;
    }

    private mergeConfig<D>(config: SideSheetConfig<D>): ResolvedSideSheetConfig<D> {
        return {
            data: config.data,
            bindDataToInputs: config.bindDataToInputs ?? false,
            side: config.side ?? 'end',
            type: config.type ?? 'default',
            inset: config.inset ?? false,
            divider: config.divider ?? false,
            width: config.width ?? '16em',
            closeExisting: config.closeExisting ?? false,
            host: config.host ?? 'current',
            scale: config.scale,
            viewContainerRef: config.viewContainerRef,
            injector: config.injector ?? this.injector,
        };
    }

    private createInjector<T, D, R>(
        component: Type<T>,
        config: ResolvedSideSheetConfig<D>,
        sheetRef: SideSheetRef<T, R>,
    ): Injector {
        return Injector.create({
            parent: config.injector,
            providers: [
                { provide: SideSheetRef, useValue: sheetRef },
                { provide: SIDE_SHEET_DATA, useValue: config.data },
                { provide: SIDE_SHEET_CONFIG, useValue: config },
                { provide: SIDE_SHEET_COMPONENT, useValue: component },
            ],
        });
    }

    private bindDataToInputs<T, D>(
        componentRef: ComponentRef<T>,
        config: ResolvedSideSheetConfig<D>,
    ): void {
        if (!config.bindDataToInputs || !this.canBindDataToInputs(config.data)) {
            return;
        }

        Object.entries(config.data).forEach(([inputName, inputValue]) => {
            componentRef.setInput(inputName, inputValue);
        });
    }

    private canBindDataToInputs(data: unknown): data is Record<string, unknown> {
        return typeof data === 'object' && data !== null && !Array.isArray(data);
    }

    private disposeOutletState(state: SideSheetOutletState): void {
        this.disposeSideSheetRefs(state);

        if (state.outlet.hasAttached()) {
            state.outlet.detach();
        }
    }

    private disposeSideSheetRefs(state: SideSheetOutletState): void {
        const refs = [...state.refs];

        state.refs.length = 0;

        refs.forEach((ref) => {
            ref.dispose();
        });
    }

    private removeSideSheetRef(state: SideSheetOutletState, sheetRef: SideSheetRef): void {
        const index = state.refs.indexOf(sheetRef);

        if (index === -1) {
            return;
        }

        state.refs.splice(index, 1);
        this.getVisibleRef(state)?.show();
    }

    private getVisibleRef(state: SideSheetOutletState | undefined): SideSheetRef | undefined {
        if (!state || state.refs.length === 0) {
            return undefined;
        }

        return state.refs[state.refs.length - 1];
    }
}
