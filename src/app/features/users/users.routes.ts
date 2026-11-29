import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
    {
        path: "",
        redirectTo: "timeline",
        pathMatch: "full"
    },
    {
        path: 'follow-suggestions',
        loadComponent: () => import('./pages/follow-suggestions/follow-suggestions.component').then((c) => c.FollowSuggestionsComponent),
        title: 'Hekaya | Follow Suggestions'
    },
    {
        path: 'users/:userId',
        loadComponent: () => import('./pages/user-profile/user-profile.component').then((c) => c.UserProfileComponent),
        title: 'Hekaya | User Profile'
    }
]