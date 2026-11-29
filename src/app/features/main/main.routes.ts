import { Routes } from "@angular/router";

export const MAIN_ROUTES: Routes = [
    {
        path: "",
        redirectTo: "timeline",
        pathMatch: "full"
    },
    {
        path: 'timeline',
        loadComponent: () => import('./pages/timeline/timeline.component').then((c) => c.TimelineComponent),
        title: 'timeline'
    },
    {
        path: 'posts/:postId',
        loadComponent: () => import('./pages/single-post/single-post.component').then((c) => c.SinglePostComponent),
        title: 'Hekaya | Post'
    },
    {
        path: 'notifications',
        loadComponent: () => import('./notifications/pages/notifications/notifications.component').then((c) => c.NotificationsComponent),
        title: 'Hekaya | Notifications'
    }
]