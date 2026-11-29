import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { ProfileResponse } from '../models/profile.interface';
import { Observable } from 'rxjs';
import { ProfilePhotoResponse } from '../models/profile-photo-response.interface';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.baseUrl;

  getMyProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(
      `${this.apiUrl}/users/profile-data`
    );
  }

  uploadProfilePhoto(photo: File): Observable<ProfilePhotoResponse> {
    const formData = new FormData();

    formData.append('photo', photo);

    return this.http.put<ProfilePhotoResponse>(
      `${this.apiUrl}/users/upload-photo`,
      formData
    );
  }
}
