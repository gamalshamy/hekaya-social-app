
export interface CommentLikeResponse {
    success: boolean;
    message: string;
    data: {
        liked: boolean;
        likesCount: number;
        comment: {
            _id: string;
            content?: string;
            image?: string;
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
            likesCount: number;
            isReply: boolean;
            id: string;
        };
    };
}
