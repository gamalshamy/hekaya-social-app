export interface SuggestedUser {
    _id: string;
    name: string;
    username: string;
    photo: string;
    mutualFollowersCount: number;
    followersCount: number;
}

export interface FollowSuggestionsResponse {
    success: boolean;
    message: string;
    data: {
        suggestions: SuggestedUser[];
    };
    meta: {
        pagination: {
            currentPage: number;
            limit: number;
            total: number;
            numberOfPages: number;
            nextPage: number | null;
        };
    };
}
