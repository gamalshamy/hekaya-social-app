export interface ProfileResponse {
    success: boolean;
    message: string;
    data: {
        user: ProfileUser;
    };
}
export interface ProfileUser {
    _id: string;
    name: string;
    username: string;
    email: string;
    dateOfBirth: string;
    gender: 'male' | 'female';
    photo: string;
    cover: string;
    bookmarks: string[];
    followers: string[];
    following: string[];
    createdAt: string;
    followersCount: number;
    followingCount: number;
    bookmarksCount: number;
    id: string;
}