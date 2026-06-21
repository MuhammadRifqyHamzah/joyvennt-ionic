import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  locationOutline,
  heartOutline,
  heart,
  arrowBackOutline,
  checkmarkCircle,
  starOutline,
  ticketOutline,
  informationCircleOutline
} from 'ionicons/icons';
import { EventService, EventItem } from '../../services/event.service';

export interface TicketCategory {
  name: string;
  total: number;
  sold: number;
  remaining: number;
  soldPercentage: number;
  statusText: string;
  statusColor: string; // 'green' | 'orange' | 'red'
  icon: string;
}

@Component({
  selector: 'app-detail-event',
  templateUrl: './detail-event.page.html',
  styleUrls: ['./detail-event.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonIcon
  ],
})
export class DetailEventPage implements OnInit, OnDestroy {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private eventService = inject(EventService);

  eventType = '';
  eventTitle = '';
  eventImage = '';
  eventPrice = '';
  eventDate = '';
  eventLocation = '';
  eventDescription = '';

  ticketCategories: TicketCategory[] = [];
  totalTickets = 0;
  soldTickets = 0;
  remainingTickets = 0;
  soldPercentage = 0;
  ticketStatusText = '';
  ticketStatusColor = '';
  isLoading = true;
  hasError = false;

  private eventSubscription!: Subscription;

  constructor() {
    addIcons({
      calendarOutline,
      locationOutline,
      heartOutline,
      heart,
      arrowBackOutline,
      checkmarkCircle,
      starOutline,
      ticketOutline,
      informationCircleOutline
    });
  }

  ngOnInit(): void {
    const type = this.route.snapshot.queryParamMap.get('type');
    this.eventType = type || '';

    this.isLoading = true;
    this.hasError = false;

    if (!this.eventType) {
      this.isLoading = false;
      this.hasError = true;
      return;
    }

    this.eventSubscription = this.eventService.getEventById(this.eventType).subscribe({
      next: (event) => {
        this.isLoading = false;
        if (event) {
          this.setEventDetails(event);
        } else {
          this.hasError = true;
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.hasError = true;
        console.error('Error fetching event details:', err);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.eventSubscription) {
      this.eventSubscription.unsubscribe();
    }
  }

  private setEventDetails(event: EventItem) {
    this.eventTitle = event.title;
    this.eventImage = event.image;
    this.eventPrice = event.price;
    this.eventDate = event.date;
    this.eventLocation = event.location;
    this.eventDescription = event.description;

    this.ticketCategories = event.ticketCategories.map(cat => {
      const remaining = cat.total - cat.sold;
      const soldPercentage = cat.total > 0 ? Math.round((cat.sold / cat.total) * 100) : 0;
      let statusText = 'Available';
      let statusColor = 'green';
      if (remaining === 0) {
        statusText = 'Sold Out';
        statusColor = 'red';
      } else if (remaining <= 10) {
        statusText = 'Almost Sold Out';
        statusColor = 'red';
      } else if (remaining <= 20) {
        statusText = 'Limited Tickets';
        statusColor = 'orange';
      }
      return {
        name: cat.name,
        total: cat.total,
        sold: cat.sold,
        remaining: remaining,
        soldPercentage: soldPercentage,
        statusText: statusText,
        statusColor: statusColor,
        icon: cat.icon
      };
    });

    this.totalTickets = event.ticketCategories.reduce((sum, cat) => sum + cat.total, 0);
    this.soldTickets = event.ticketCategories.reduce((sum, cat) => sum + cat.sold, 0);
    this.remainingTickets = this.totalTickets - this.soldTickets;
    this.soldPercentage = this.totalTickets > 0 ? Math.round((this.soldTickets / this.totalTickets) * 100) : 0;

    // Determine Overall Status Color & Text (MD3 styling)
    this.updateStatusText();
  }

  private updateStatusText() {
    if (this.remainingTickets === 0 && this.totalTickets > 0) {
      this.ticketStatusText = 'Sold Out';
      this.ticketStatusColor = 'red';
    } else if (this.remainingTickets <= 15 && this.totalTickets > 0) {
      this.ticketStatusText = 'Almost Sold Out';
      this.ticketStatusColor = 'red';
    } else if (this.remainingTickets <= 40 && this.totalTickets > 0) {
      this.ticketStatusText = 'Limited Tickets';
      this.ticketStatusColor = 'orange';
    } else {
      this.ticketStatusText = 'Available';
      this.ticketStatusColor = 'green';
    }
  }

  isSaved(): boolean {
    return this.eventService.isSaved(this.eventType);
  }

  toggleSave() {
    this.eventService.toggleSave(this.eventType);
  }

  goBack() {
    this.router.navigate(['/tabs/home']);
  }

  goToBooking() {
    this.router.navigate(
      ['/booking'],
      {
        queryParams: {
          type: this.eventType
        }
      }
    );
  }
}