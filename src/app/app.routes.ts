import { Routes } from '@angular/router';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { AUTH_ROUTES } from './features/auth/auth.routes';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { MAIN_ROUTES } from './features/main/main.routes';
import { PROFILE_ROUTES } from './features/profile/profile.routes';
import { USERS_ROUTES } from './features/users/users.routes';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';

export const routes: Routes = [
    // {
    //     path:'', redirectTo'', pathMatch:'full'
    // },
    {
        path: '',
        component: AuthLayoutComponent,
        canActivate: [guestGuard],
        children: AUTH_ROUTES
    },
    {
        path: '',
        component: MainLayoutComponent,
        canActivate: [authGuard],
        children: MAIN_ROUTES
    },
    {
        path: '',
        component: MainLayoutComponent,
        canActivate: [authGuard],
        children: PROFILE_ROUTES
    },
    {
        path: '',
        component: MainLayoutComponent,
        canActivate: [authGuard],
        children: USERS_ROUTES
    },
    {
        path: '**',
        loadComponent: () => import('./shared/components/not-found/not-found.component').then((c) => c.NotFoundComponent)
    }
];
