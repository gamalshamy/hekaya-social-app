import { Routes } from '@angular/router';

export const PROFILE_ROUTES: Routes = [
    {
        path: "",
        redirectTo: "timeline",
        pathMatch: "full"
    },
    {
        path: 'profile',
        loadComponent: () => import('./pages/my-profile/my-profile.component').then((c) => c.MyProfileComponent),
        title: 'Hekaya | Profile'
    },
    {
        path: 'change-password',
        loadComponent: () => import('./pages/change-password/change-password.component').then((c) => c.ChangePasswordComponent),
        title: 'Hekaya | Change Password'
    },
]