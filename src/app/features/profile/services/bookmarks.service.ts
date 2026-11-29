import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs';
import { BookmarksResponse } from '../models/bookmarks-response.interface';

@Injectable({
  providedIn: 'root',
})
export class BookmarksService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.baseUrl;

  getBookmarks(page = 1, limit = 20): Observable<BookmarksResponse> {
    const params = new HttpParams()
      .set('page', page)
      .set('limit', limit);

    return this.http.get<BookmarksResponse>(
      `${this.apiUrl}/users/bookmarks`,
      { params }
    );
  }
}
