import { Component, OnDestroy, signal, EffectRef, inject, Injector } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Badge, Divider, IconButton, IconElement, MaterialIcon, NavigationBar, NavigationItem, SheetsService, SideSheetRef, TypeBody, TypeDisplay } from '@almoamendev/ngx-md3';
import { Playground } from '../../playground/playground';
import { Shiki } from '../../shiki/shiki';
import { NavBarConfig } from './nav-bar-config/nav-bar-config';

import { bindConfig } from '../../../shared/bind-config';
@Component({
    selector: 'app-navigation-bar',
    imports: [
        NavigationBar,
        NavigationItem,
        IconElement,
        MaterialIcon,
        IconButton,
        Badge,
        Playground,
        Divider,
        Shiki,
        TypeBody,
        TypeDisplay,
        RouterLink,
    ],
    templateUrl: './navigation-bar.component.html',
    styleUrl: './navigation-bar.component.scss',
})
export class NavigationBarComponent implements OnDestroy {
    private configSheet: SideSheetRef<NavBarConfig> | undefined;
    private configBinding: EffectRef | undefined;
    private readonly injector = inject(Injector);
    public configOpen = signal(false);

    public activeItem = signal<string>('home');
    public badge = signal<'none' | 'dot' | 'count'>('none');

    public apiImport: string = `// Component imports
import {
    NavigationBar,
    NavigationItem,
    IconElement,
    MaterialIcon, // optional
    Badge, // optional
} from '@almoamendev/ngx-md3';`;

    public apiData: string = `// NavigationBar has no configurable inputs.
// Its layout switches automatically between a horizontal bar
// (medium and expanded window sizes) and a vertical, compact
// bar (compact window size).`;

    public apiTypes: string = `// Types

// see the navigation item and navigation rail pages
// for the full NavigationItem and Badge API`;

    public apiUsage: string = `<!-- Component usage -->

<md3-navigation-bar>
    <button type="button" md3-nav-item [class.md3-active]="isHomeActive">
        <md3-icon md3-icon-element>home</md3-icon>
        <!-- optional: filled icon swapped in when the item is active -->
        <md3-icon md3-icon-element="active" filled>home</md3-icon>
        Home
    </button>
</md3-navigation-bar>

<!-- active state is automatic when routerLink is present -->
<a routerLink="/home" md3-nav-item>
    <md3-icon md3-icon-element>home</md3-icon>
    Home
</a>

<!-- item with a badge -->
<button type="button" md3-nav-item>
    <md3-badge small></md3-badge>
    <!-- or a numeric/text badge -->
    <!-- <md3-badge>9</md3-badge> -->
    <md3-icon md3-icon-element>mail</md3-icon>
    Mail
</button>`;

    constructor(
        private sheetsService: SheetsService,
    ) {
    }

    public openConfig(): void {
        if (this.configOpen()) {
            this.configSheet?.close();
            return;
        }

        this.configSheet = this.sheetsService.openSideSheet(NavBarConfig, {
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
            badge: this.badge(),
        }, (value) => {
            this.badge.set(value.badge);
        }, this.injector);
    }
}
