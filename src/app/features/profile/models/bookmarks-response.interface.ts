import { Post } from "../../main/models/post.interface";

export interface BookmarksResponse {
    success: boolean;
    message: string;
    data: {
        bookmarks: Post[];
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