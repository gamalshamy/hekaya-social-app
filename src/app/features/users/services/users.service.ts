import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs';
import { FollowSuggestionsResponse } from '../models/follow-suggestions.interface';
import { FollowUserResponse } from '../models/follow-user-response.interface';
import { UserProfileResponse } from '../models/user-profile.interface';
import { PostsResponse } from '../../main/models/posts-response.interface';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.baseUrl;

  getFollowSuggestions(page = 1, limit = 20): Observable<FollowSuggestionsResponse> {
    const params = new HttpParams()
      .set('page', page)
      .set('limit', limit);

    return this.http.get<FollowSuggestionsResponse>(
      `${this.apiUrl}/users/suggestions`,
      { params }
    );
  }

  followUser(userId: string): Observable<FollowUserResponse> {
    return this.http.put<FollowUserResponse>(
      `${this.apiUrl}/users/${userId}/follow`,
      {}
    );
  }

  getUserProfile(userId: string): Observable<UserProfileResponse> {
    return this.http.get<UserProfileResponse>(
      `${this.apiUrl}/users/${userId}/profile`
    );
  }

  getUserPosts(userId: string, page = 1, limit = 10): Observable<PostsResponse> {
    const params = new HttpParams()
      .set('page', page)
      .set('limit', limit);

    return this.http.get<PostsResponse>(
      `${this.apiUrl}/users/${userId}/posts`,
      { params }
    );
  }
}
