import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
    {
        path: "",
        redirectTo: "timeline",
        pathMatch: "full"
    },
    {
        path: 'profile',
        loadComponent: () => import('./pages/follow-suggestions/follow-suggestions.component').then((c) => c.FollowSuggestionsComponent),
        title: 'Hekaya | Follow Suggestions'
    }
]