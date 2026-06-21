import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonContent, IonIcon, IonRippleEffect } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, trophyOutline } from 'ionicons/icons';
import { LuckyDrawService, LuckyDrawWinnerItem } from '../../services/lucky-draw.service';

@Component({
  selector: 'app-lucky-draw',
  templateUrl: './lucky-draw.page.html',
  styleUrls: ['./lucky-draw.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonIcon,
    IonRippleEffect
  ]
})
export class LuckyDrawPage implements OnInit {
  private router = inject(Router);
  private luckyDrawService = inject(LuckyDrawService);

  wins: LuckyDrawWinnerItem[] = [];
  isLoading = false;

  constructor() {
    addIcons({
      arrowBackOutline,
      trophyOutline
    });
  }

  ngOnInit() {
    this.loadWins();
  }

  ionViewWillEnter() {
    this.loadWins();
  }

  loadWins() {
    this.isLoading = true;
    this.luckyDrawService.getMyWins().subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res && res.success && res.data) {
          this.wins = res.data;
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Error loading lucky draw wins:', err);
      }
    });
  }

  formatWonDate(wonAtStr: string): string {
    if (!wonAtStr) return '';
    try {
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      const parts = wonAtStr.split(' ');
      if (parts.length >= 1) {
        const dateParts = parts[0].split('-');
        if (dateParts.length === 3) {
          const year = dateParts[0];
          const monthIndex = parseInt(dateParts[1], 10) - 1;
          const day = parseInt(dateParts[2], 10);
          const monthName = months[monthIndex] || dateParts[1];
          
          let timePart = '';
          if (parts.length >= 2) {
            const timeParts = parts[1].split(':');
            if (timeParts.length >= 2) {
              timePart = ` ${timeParts[0]}:${timeParts[1]} WIB`;
            }
          }
          return `${day} ${monthName} ${year}${timePart}`;
        }
      }
      return wonAtStr;
    } catch (e) {
      return wonAtStr;
    }
  }

  goBack() {
    this.router.navigate(['/tabs/profile']);
  }
}
