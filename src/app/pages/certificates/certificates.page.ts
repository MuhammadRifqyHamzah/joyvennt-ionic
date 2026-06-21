import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonContent, IonIcon, IonRippleEffect } from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  ribbonOutline,
  checkmarkCircle,
  chevronForwardOutline
} from 'ionicons/icons';
import { ProfileService } from '../../services/profile.service';
import { CertificateService } from '../../services/certificate.service';

@Component({
  selector: 'app-certificates',
  templateUrl: './certificates.page.html',
  styleUrls: ['./certificates.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonIcon,
    IonRippleEffect
  ]
})
export class CertificatesPage implements OnInit, OnDestroy {
  private router = inject(Router);
  private profileService = inject(ProfileService);
  private certificateService = inject(CertificateService);

  userName = '';
  certificates: any[] = [];
  isLoading = false;
  private profileSubscription!: Subscription;

  constructor() {
    addIcons({
      arrowBackOutline,
      ribbonOutline,
      checkmarkCircle,
      chevronForwardOutline
    });
  }

  ngOnInit() {
    this.profileSubscription = this.profileService.profile$.subscribe(profile => {
      this.userName = profile.fullName;
      this.loadCertificates();
    });
  }

  ngOnDestroy() {
    if (this.profileSubscription) {
      this.profileSubscription.unsubscribe();
    }
  }

  ionViewWillEnter() {
    this.loadCertificates();
  }

  loadCertificates() {
    this.isLoading = true;
    this.certificateService.getMyCertificates().subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res && res.success && res.data) {
          this.certificates = res.data.map((cert: any) => {
            let formattedDate = '';
            if (cert.registration?.event?.start_date) {
              formattedDate = this.formatEventDate(
                cert.registration.event.start_date,
                cert.registration.event.start_time
              );
            }

            return {
              id: cert.certificate_code,
              certificateFile: cert.certificate_file,
              bookingId: cert.registration?.payment_reference || '',
              eventId: cert.registration?.event_id,
              eventTitle: cert.registration?.event?.name || 'JoyVent Event',
              participantName: cert.registration?.user?.name || this.userName || 'JoyVent Participant',
              eventDate: formattedDate,
              organizer: cert.registration?.event?.organizer_name || 'JoyVent Organizer',
              status: cert.is_valid ? 'Verified' : 'Invalid',
              qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=VERIFIED-JOYVENT-${cert.certificate_code}`,
              fullBooking: cert.registration
            };
          });
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Error loading certificates from API:', err);
      }
    });
  }

  formatEventDate(dateStr: string, timeStr?: string): string {
    if (!dateStr) return '';
    try {
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const year = parts[0];
        const monthIndex = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const monthName = months[monthIndex] || parts[1];
        
        let timePart = '';
        if (timeStr) {
          const tParts = timeStr.split(':');
          if (tParts.length >= 2) {
            timePart = ` • ${tParts[0]}.${tParts[1]}`;
          }
        }
        return `${day} ${monthName} ${year}${timePart}`;
      }
      return dateStr;
    } catch (e) {
      return dateStr;
    }
  }

  goBack() {
    this.router.navigate(['/tabs/profile']);
  }

  viewCertificate(cert: any) {
    this.router.navigate(
      ['/certificate-detail'],
      {
        state: cert
      }
    );
  }
}
