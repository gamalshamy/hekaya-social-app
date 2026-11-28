export interface CommentRepliesResponse {
    success: boolean;
    message: string;

    data: {
        replies: {
            _id: string;
            content?: string;
            image?: string;

            commentCreator: {
                _id: string;
                name: string;
                username: string;
                photo: string;
                followersCount: number;
                followingCount: number;
                bookmarksCount: number;
                id: string;
            };

            post: string;
            parentComment: string;
            likes: string[];
            createdAt: string;
            likesCount: number;
            isReply: boolean;
            id: string;
        }[];
    };

    meta: {
        pagination: {
            currentPage: number;
            limit: number;
            total: number;
            numberOfPages: number;
        };
    };
}