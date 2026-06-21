import { Component, OnInit, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon, IonRippleEffect } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  cameraOutline,
  personOutline,
  mailOutline,
  callOutline,
  locationOutline,
  checkmarkCircle,
  lockClosedOutline,
  chevronForwardOutline
} from 'ionicons/icons';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-edit-profile',
  templateUrl: './edit-profile.page.html',
  styleUrls: ['./edit-profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonIcon,
    IonRippleEffect
  ],
})
export class EditProfilePage implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  private router = inject(Router);
  private profileService = inject(ProfileService);

  fullName = '';
  email = '';
  phone = '';
  location = '';
  avatar = '';
  avatarFailed = false;
  selectedFile: File | null = null;
  isLoading = false;

  /* SAVE NOTIFICATION */
  savedSuccess = false;

  constructor() {
    addIcons({
      arrowBackOutline,
      cameraOutline,
      personOutline,
      mailOutline,
      callOutline,
      locationOutline,
      checkmarkCircle,
      lockClosedOutline,
      chevronForwardOutline
    });
  }

  ngOnInit() {
    const profile = this.profileService.getProfile();
    this.fullName = profile.fullName;
    this.email = profile.email;
    this.phone = profile.phone;
    this.location = profile.location;
    this.avatar = profile.avatar;
    this.avatarFailed = false;
  }

  /* BACK TO PROFILE PAGE */
  goBack() {
    this.router.navigate(['/tabs/profile']);
  }

  /* SAVE CHANGES HANDLER */
  saveChanges() {
    if (
      this.fullName.trim() === '' ||
      this.email.trim() === '' ||
      this.phone.trim() === '' ||
      this.location.trim() === ''
    ) {
      alert('Tolong lengkapi semua field terlebih dahulu.');
      return;
    }

    this.isLoading = true;

    const formData = new FormData();
    formData.append('name', this.fullName.trim());
    formData.append('email', this.email.trim());
    formData.append('phone', this.phone.trim());
    formData.append('location', this.location.trim());
    if (this.selectedFile) {
      formData.append('profile_photo', this.selectedFile);
    }

    this.profileService.updateProfile(formData).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res && res.success) {
          // Trigger success notification
          this.savedSuccess = true;

          // Wait 1.5 seconds and go back to profile
          setTimeout(() => {
            this.savedSuccess = false;
            this.goBack();
          }, 1500);
        } else {
          alert(res.message || 'Gagal memperbarui profil.');
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Update profile error:', err);
        let errMsg = 'Terjadi kesalahan saat memperbarui profil.';
        if (err && err.error && err.error.message) {
          errMsg = err.error.message;
        } else if (err && err.error && err.error.errors) {
          const validationErrors = err.error.errors;
          const messages = Object.keys(validationErrors).map(key => validationErrors[key].join(' '));
          errMsg = messages.join('\n');
        }
        alert(errMsg);
      }
    });
  }

  /* CHANGE PASSWORD ACTION */
  changePassword() {
    alert('Buka dialog ubah password (fitur simulasi).');
  }

  onAvatarError() {
    this.avatarFailed = true;
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  triggerFileInput() {
    if (this.fileInput) {
      this.fileInput.nativeElement.click();
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.avatar = reader.result as string;
        this.avatarFailed = false; // Reset fallback
      };
      reader.readAsDataURL(file);
    }
  }
}
