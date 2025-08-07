import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {UpdateUser, User} from '../../models';
import {AuthService} from '../../services/auth';
import {UserService} from '../../services/user.service';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Alerts} from '../../components/alerts/alerts';
import { Subject, Subscription, takeUntil } from 'rxjs';


@Component({
  selector: 'app-profile',
  imports: [
    ReactiveFormsModule,
    Alerts
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit, OnDestroy{
  @ViewChild("overlayProfile") overlayProfile!: ElementRef<HTMLElement>;
  @ViewChild(Alerts) alert!:Alerts;
  private destroy$ = new Subject<void>();
  private token!: string;
  protected user!:User | null | undefined;
  protected isAdmin!: boolean;
  protected isUser!:boolean;
  

  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private cdRef: ChangeDetectorRef
  ){}

  public ngOnInit(): void {
    this.user = this.authService.getUserLS;
    this.token = this.authService.getTokenLS!;
    this.isAdmin = this.authService.isAdmin;
    this.isUser = this.authService.isUser;
    this.findUser();
  }

  public ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected formUpdate = new FormGroup({
    name: new FormControl("", [ Validators.required, Validators.minLength(3) ]),
    lastname: new FormControl("", [ Validators.required, Validators.minLength(3) ]),
    phone: new FormControl("", [ Validators.required, Validators.minLength(10), Validators.maxLength(10) ])
  });

  protected get name(): FormControl{
    return this.formUpdate.get("name") as FormControl;
  }

  protected get lastname(): FormControl{
    return this.formUpdate.get("lastname") as FormControl;
  }

  protected get phone(): FormControl{
    return this.formUpdate.get("phone") as FormControl;
  }

  private findUser(){
    this.userService.findUser( this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(({ data, message }) => {
        if(!data) return this.alert.handleShowAlertDanger(message);
        this.user = data
      });
  }

  protected handleOpenAndCloseOverlay(){
    if(this.overlayProfile.nativeElement.classList.contains("overlay__profile__active")){
      return this.overlayProfile.nativeElement.classList.remove("overlay__profile__active");
    }
    this.formUpdate.patchValue({ ...this.user });
    return this.overlayProfile.nativeElement.classList.add("overlay__profile__active");
  }



  protected handleSubmit(){
    const data = this.formUpdate.value as UpdateUser;
    this.userService.updateUser( data, this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data }) => {

          if( code !== 201 ){
            return this.alert.handleShowAlertDanger(message);
          }

          this.user = data;
          this.formUpdate.reset();
          this.handleOpenAndCloseOverlay();
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }

}
