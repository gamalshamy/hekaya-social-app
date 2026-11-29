
export interface NotificationUser {
    _id: string;
    name: string;
    photo: string;
}

export interface NotificationEntityUser {
    _id: string;
    name: string;
    username: string;
    photo: string;
    followersCount: number;
    followingCount: number;
    bookmarksCount: number;
    id: string;
}

export interface NotificationEntityPost {
    _id: string;
    body?: string;
    user: string;
    commentsCount: number;
    topComment: {
        _id: string;
        content: string;
        commentCreator: {
            _id: string;
            name: string;
            username: string;
            photo: string;
        };
        post: string;
        parentComment: string | null;
        likes: string[];
        createdAt: string;
    } | null;
    sharesCount: number;
    likesCount: number;
    isShare: boolean;
    id: string;
}

export interface AppNotification {
    _id: string;
    recipient: NotificationUser;
    actor: NotificationUser;
    type: string;
    entityType: 'user' | 'post';
    entityId: string;
    isRead: boolean;
    createdAt: string;
    entity: NotificationEntityUser | NotificationEntityPost;
}

export interface NotificationsPagination {
    currentPage: number;
    limit: number;
    total: number;
    numberOfPages: number;
    nextPage: number | null;
}

export interface NotificationsResponse {
    success: boolean;
    message: string;
    data: {
        notifications: AppNotification[];
    };
    meta: {
        feedMode: string;
        pagination: NotificationsPagination;
    };
}
