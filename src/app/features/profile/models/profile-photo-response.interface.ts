export interface ProfilePhotoResponse {
    success: boolean;
    message: string;
    data: {
        photo: string;
        postId: string;
    };
}