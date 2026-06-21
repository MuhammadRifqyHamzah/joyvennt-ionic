import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LuckyDrawWinnerItem {
  id: number;
  event_name: string;
  event_id: number;
  prize_name: string;
  won_at: string;
}

export interface LuckyDrawResponse {
  success: boolean;
  data: LuckyDrawWinnerItem[];
}

@Injectable({
  providedIn: 'root'
})
export class LuckyDrawService {
  private http = inject(HttpClient);

  getMyWins(): Observable<LuckyDrawResponse> {
    return this.http.get<LuckyDrawResponse>(`${environment.apiUrl}/lucky-draw/my-wins`);
  }
}
