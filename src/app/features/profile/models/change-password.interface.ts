export interface ChangePasswordResponse {
    success: boolean;
    message: string;
    data: {
        token: string;
        tokenType: string;
        expiresIn: string;
    };
}