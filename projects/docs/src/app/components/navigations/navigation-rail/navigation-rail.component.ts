import { Component, effect, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Badge, Divider, FloatingActionButton, IconButton, IconElement, MaterialIcon, NavigationGroup, NavigationItem, NavigationRail, SheetsService, SideSheetRef, TypeBody, TypeDisplay } from '@almoamendev/ngx-md3';
import { Playground } from '../../playground/playground';
import { Shiki } from '../../shiki/shiki';
import { NavRailConfig } from './nav-rail-config/nav-rail-config';

import { bindConfig } from '../../../shared/bind-config';
@Component({
    selector: 'app-navigation-rail',
    imports: [
        NavigationRail,
        NavigationGroup,
        NavigationItem,
        IconButton,
        IconElement,
        MaterialIcon,
        FloatingActionButton,
        Badge,
        Playground,
        Divider,
        Shiki,
        TypeBody,
        TypeDisplay,
        RouterLink,
    ],
    templateUrl: './navigation-rail.component.html',
    styleUrl: './navigation-rail.component.scss',
})
export class NavigationRailComponent implements OnDestroy {
    private configSheet: SideSheetRef<NavRailConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public activeItem = signal<string>('home');

    public expanded = signal<boolean>(false);
    public hideMenuButton = signal<boolean>(false);
    public fullWidthIndicator = signal<boolean>(false);
    public menuAlignment = signal<'start' | 'center' | 'end'>('start');
    public containerStyle = signal<'none' | 'elevated' | 'divider'>('none');
    public collapsedLayout = signal<'compact' | 'narrow' | 'hidden'>('compact');
    public expandedLayout = signal<'standard' | 'modal'>('standard');
    public showFab = signal<boolean>(false);
    public badge = signal<'none' | 'dot' | 'count'>('none');
    public collapseMode = signal<'none' | 'hide' | 'show'>('none');

    public apiImport: string = `// Component imports
import {
    NavigationRail,
    NavigationGroup, // optional
    NavigationItem,
    IconElement,
    MaterialIcon, // optional
    FloatingActionButton, // optional
    Badge, // optional
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// Inputs
public expanded = model<boolean>(false, {
    alias: 'expanded',
});
public hideMenuButton = input<boolean, unknown>(false, {
    alias: 'hide-menu-button',
    transform: booleanAttribute,
});
public fullWidthIndicator = input<boolean, unknown>(false, {
    alias: 'full-width-indicator',
    transform: booleanAttribute,
});
public menuAlignment = input<MenuAlignment>('start', {
    alias: 'menu-alignment',
    transform: (v) => v as MenuAlignment,
});
public containerStyle = input<ContainerStyle>('none', {
    alias: 'container-style',
});
public collapsedMode = input<CollapsedLayout>('compact', {
    alias: 'collapsed-layout',
});
public expandedMode = input<ExpandedLayout>('standard', {
    alias: 'expanded-layout',
});`;

    public apiTypes: string = `// Types

// inline unions, not exported as named types
type ContainerStyle = 'none' | 'elevated' | 'divider';
type CollapsedLayout = 'compact' | 'narrow' | 'hidden';
type ExpandedLayout = 'standard' | 'modal';
type MenuAlignment = 'start' | 'center' | 'end';`;

    public apiUsage: string = `<!-- Component usage -->

<!-- basic navigation rail -->
<md3-navigation-rail>
    <button type="button" md3-nav-item [class.md3-active]="isHomeActive">
        <md3-icon md3-icon-element>home</md3-icon>
        <!-- optional: filled icon swapped in when the item is active -->
        <md3-icon md3-icon-element="active" filled>home</md3-icon>
        Home
    </button>
</md3-navigation-rail>

<!-- active state is automatic when routerLink is present -->
<a routerLink="/home" md3-nav-item>
    <md3-icon md3-icon-element>home</md3-icon>
    Home
</a>

<!-- grouping items -->
<md3-navigation-rail>
    <md3-nav-group label="Library" collapse-mode="hide">
        <button type="button" md3-nav-item>...</button>
        <button type="button" md3-nav-item>...</button>
    </md3-nav-group>
</md3-navigation-rail>

<!-- item with a badge -->
<button type="button" md3-nav-item>
    <md3-badge small></md3-badge>
    <!-- or a numeric/text badge -->
    <!-- <md3-badge>9</md3-badge> -->
    <md3-icon md3-icon-element>mail</md3-icon>
    Mail
</button>

<!-- with a floating action button -->
<md3-navigation-rail>
    <button type="button" md3-fab>
        <md3-icon md3-icon-element>edit</md3-icon>
    </button>
    ...
</md3-navigation-rail>

<!-- footer pinned to the bottom of the rail -->
<md3-navigation-rail>
    <button type="button" md3-nav-item>...</button>
    ...
    <ng-container md3-nav-footer>
        <button type="button" md3-nav-item>
            <md3-icon md3-icon-element>help</md3-icon>
            Help
        </button>
    </ng-container>
</md3-navigation-rail>

<!-- custom expand/collapse menu icons -->
<md3-navigation-rail>
    <md3-icon md3-icon-element="expand">menu</md3-icon>
    <md3-icon md3-icon-element="collapse">menu_open</md3-icon>
    ...
</md3-navigation-rail>

<!-- two-way expanded binding -->
<md3-navigation-rail [(expanded)]="expandedRail">
    ...
</md3-navigation-rail>`;

    constructor(
        private sheetsService: SheetsService,
    ) {
        effect(() => {
            const isExpanded = this.expanded();
            this.configSheet?.componentInstance?.model.update((model) => ({ ...model, expanded: isExpanded }));
        });
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(NavRailConfig, {
            side: 'end',
            type: 'default',
            inset: true,
            closeExisting: true,
            bindDataToInputs: true,
        });
        this.configOpen.set(true);

        this.registerConfigEvents();

        this.configSheet.afterClosed().subscribe((_) => {
            this.configBinding?.destroy();
            this.configSheet = undefined;
            this.configOpen.set(false);
        });
    }

    ngOnDestroy(): void {
        this.configSheet?.close();
    }

    private registerConfigEvents() {
        const config = this.configSheet?.componentInstance;
        if (!config) {
            return;
        }

        this.configBinding = bindConfig(config.model, {
            expanded: this.expanded(),
            hideMenuButton: this.hideMenuButton(),
            fullWidthIndicator: this.fullWidthIndicator(),
            showFab: this.showFab(),
            menuAlignment: this.menuAlignment(),
            badge: this.badge(),
            containerStyle: this.containerStyle(),
            collapsedLayout: this.collapsedLayout(),
            expandedLayout: this.expandedLayout(),
            collapseMode: this.collapseMode(),
        }, (value) => {
            this.expanded.set(value.expanded);
            this.hideMenuButton.set(value.hideMenuButton);
            this.fullWidthIndicator.set(value.fullWidthIndicator);
            this.showFab.set(value.showFab);
            this.menuAlignment.set(value.menuAlignment);
            this.badge.set(value.badge);
            this.containerStyle.set(value.containerStyle);
            this.collapsedLayout.set(value.collapsedLayout);
            this.expandedLayout.set(value.expandedLayout);
            this.collapseMode.set(value.collapseMode);
        }, this.injector);
    }
}
