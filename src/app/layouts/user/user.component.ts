import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {NavbarComponent} from '../../components/navbar/navbar.component';
import {RouterOutlet} from '@angular/router';
import { WebsocketsService } from '../../services/websockets.service';
import { Alerts } from '../../components/alerts/alerts';
import { AuthService } from '../../services/auth';
import { User } from '../../models';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-user',
  imports: [
    NavbarComponent,
    RouterOutlet,
    Alerts
  ],
  templateUrl: './user.component.html',
  styleUrl: './user.component.scss'
})
export class UserComponent implements OnInit, OnDestroy {
  @ViewChild(Alerts) alert!:Alerts;
  private user!: User;
  private destroy$ = new Subject<void>();

  constructor( 
    private readonly wsService: WebsocketsService,
    private readonly authService: AuthService
  ){}

  ngOnInit(): void {
    this.user = this.authService.getUserLS!;
    this.getNotificationUser();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getNotificationUser(){
    this.wsService.listen('notification-to-user')
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( response => {
        if( response.id === this.user.id){ 
          this.alert.handlePlayNotification();
          return this.alert.handleShowAlertSuccess( response.message);
        }
      });
  }

}
