export interface FollowUserResponse {
    success: boolean;
    message: string;
    data: {
        following: boolean;
        followersCount: number;
    };
}
