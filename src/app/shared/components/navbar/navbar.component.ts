import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../features/auth/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';

interface NavItem {
  label: string;
  route: string;
  icon: 'home' | 'users' | 'bell' | 'bookmark' | 'user';
}


@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  readonly authService = inject(AuthService);
  readonly themeService = inject(ThemeService);

  readonly isUserMenuOpen = signal(false);

  readonly navItems: NavItem[] = [
    {
      label: 'Timeline',
      route: '/timeline',
      icon: 'home',
    },
    {
      label: 'Friends',
      route: '/follow-suggestions',
      icon: 'users',
    },
    {
      label: 'Notifications',
      route: '/notifications',
      icon: 'bell',
    },
    {
      label: 'Saved',
      route: '/bookmarks',
      icon: 'bookmark',
    },
    {
      label: 'Profile',
      route: '/profile',
      icon: 'user',
    },
  ];

  readonly mobileNavItems = this.navItems;

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleUserMenu(): void {
    this.isUserMenuOpen.update((value) => !value);
  }

  closeUserMenu(): void {
    this.isUserMenuOpen.set(false);
  }

  logout(): void {
    this.closeUserMenu();
    this.authService.logout();
  }
}