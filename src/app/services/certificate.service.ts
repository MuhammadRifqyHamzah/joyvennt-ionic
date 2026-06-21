import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface CertificateData {
  id: number;
  registration_id: number;
  certificate_code: string;
  certificate_file: string | null;
  is_valid: boolean;
  created_at: string;
  updated_at: string;
  registration?: {
    id: number;
    user_id: number;
    event_id: number;
    is_checked_in: boolean;
    event?: {
      id: number;
      name: string;
      description?: string;
      start_date: string;
      start_time: string;
      end_date?: string;
      end_time?: string;
      location: string;
      organizer_name?: string;
    };
    user?: {
      id: number;
      name: string;
      email: string;
    };
  };
}

export interface CertificateResponse {
  success: boolean;
  data: CertificateData[];
}

@Injectable({
  providedIn: 'root'
})
export class CertificateService {
  private http = inject(HttpClient);

  getMyCertificates(): Observable<CertificateResponse> {
    return this.http.get<CertificateResponse>(`${environment.apiUrl}/my-certificates`);
  }
}
