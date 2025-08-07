import { ChangeDetectorRef, Component, ElementRef, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import {LoadingComponent} from '../../components/loading/loading.component';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {AuthService} from '../../services/auth';
import {isPlatformBrowser, isPlatformServer} from '@angular/common';
import { Subject, takeUntil } from 'rxjs';


@Component({
  selector: 'app-active-account',
  imports: [
    LoadingComponent,
    RouterLink
  ],
  templateUrl: './active-account.component.html',
  styleUrl: './active-account.component.scss'
})
export class ActiveAccountComponent implements OnInit, OnDestroy {
  @ViewChild(LoadingComponent, { static: true }) protected loading!:LoadingComponent;
  @ViewChild("danger", { static: true }) protected danger!:ElementRef<HTMLElement>;
  @ViewChild("success", { static: true }) protected success!: ElementRef<HTMLElement>;
  private token!: string;
  private destroy$ = new Subject<void>();

  constructor(
    private readonly route: ActivatedRoute,
    private readonly authService: AuthService,
    @Inject( PLATFORM_ID ) private readonly platformId: Object,
    private cdRef: ChangeDetectorRef
  ){}

  ngOnInit(): void {

    if(isPlatformBrowser( this.platformId )) {
      this.getParams();
      this.activateAccount(this.token);
      this.cdRef.detectChanges();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private getParams(){
    this.loading.handleActivateLoading();
    this.route.params
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ token }) => this.token = token);
  }

  private handleActivateDanger(){
    this.danger.nativeElement.classList.add("message__confirm__active");
  }

  private handleActivatesuccess(){
    this.success.nativeElement.classList.add("message__confirm__active");
  }


  private activateAccount( token:string ){
    this.authService.activateAccount(token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ code, message }) => {
        ( code === 201) ? this.handleActivatesuccess() : this.handleActivateDanger();
        this.cdRef.detectChanges();
        this.loading.handleDeactivateLoading();
      });
  }


}
