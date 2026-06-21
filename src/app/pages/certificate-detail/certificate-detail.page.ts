import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { IonContent, IonIcon, IonRippleEffect } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  checkmarkCircle,
  downloadOutline,
  shareSocialOutline,
  ribbonOutline
} from 'ionicons/icons';
import { CertificateService } from '../../services/certificate.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-certificate-detail',
  templateUrl: './certificate-detail.page.html',
  styleUrls: ['./certificate-detail.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonIcon,
    IonRippleEffect
  ]
})
export class CertificateDetailPage implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private certificateService = inject(CertificateService);

  cert: any = null;
  certificateImageUrl = '';
  downloaded = false;
  shared = false;

  constructor() {
    addIcons({
      arrowBackOutline,
      checkmarkCircle,
      downloadOutline,
      shareSocialOutline,
      ribbonOutline
    });

    /* RECEIVE CERT STATE */
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras?.state;
    if (state) {
      this.cert = state;
      this.setCertificateImageUrl();
    }
  }

  ngOnInit() {
    /* FALLBACK IF REFRESHED / STATE LOST */
    if (!this.cert) {
      const registrationId = this.route.snapshot.queryParams['registrationId'];
      if (registrationId) {
        this.certificateService.getMyCertificates().subscribe({
          next: (res) => {
            if (res && res.success && res.data) {
              const matchedCert = res.data.find(
                (c: any) => c.registration?.id == registrationId
              );
              if (matchedCert) {
                let formattedDate = '';
                if (matchedCert.registration?.event?.start_date) {
                  formattedDate = this.formatEventDate(
                    matchedCert.registration.event.start_date,
                    matchedCert.registration.event.start_time
                  );
                }

                this.cert = {
                  id: matchedCert.certificate_code,
                  certificateFile: matchedCert.certificate_file,
                  eventTitle: matchedCert.registration?.event?.name || 'JoyVent Event',
                  participantName: matchedCert.registration?.user?.name || 'JoyVent Participant',
                  eventDate: formattedDate,
                  organizer: matchedCert.registration?.event?.organizer_name || 'JoyVent Organizer',
                  status: matchedCert.is_valid ? 'Verified' : 'Invalid',
                  qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=VERIFIED-JOYVENT-${matchedCert.certificate_code}`
                };
                this.setCertificateImageUrl();
              } else {
                this.useFallback();
              }
            } else {
              this.useFallback();
            }
          },
          error: (err) => {
            console.error('Error fetching certificate:', err);
            this.useFallback();
          }
        });
      } else {
        this.useFallback();
      }
    }
  }

  setCertificateImageUrl() {
    if (this.cert && this.cert.certificateFile) {
      const storageBaseUrl = environment.apiUrl.replace('/api', '') + '/storage';
      this.certificateImageUrl = `${storageBaseUrl}/${this.cert.certificateFile}`;
    } else {
      this.certificateImageUrl = '';
    }
  }

  useFallback() {
    this.cert = {
      id: 'JV-2026-SEM-92841',
      eventTitle: 'Digital Business Seminar 2026',
      participantName: 'JoyVent Participant',
      eventDate: '15 Juni 2026',
      organizer: 'Tech Corp Indonesia',
      status: 'Verified',
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=VERIFIED-JOYVENT-JV-2026-SEM-92841'
    };
    this.setCertificateImageUrl();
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
    this.router.navigate(['/certificates']);
  }

  downloadCertificate() {
    this.downloaded = true;
    setTimeout(() => {
      this.downloaded = false;
    }, 2500);
  }

  shareCertificate() {
    this.shared = true;
    setTimeout(() => {
      this.shared = false;
    }, 2500);
  }
}

