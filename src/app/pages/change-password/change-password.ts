import { AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, ElementRef, Inject, input, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { Form, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ValidateAccount } from '../../models';
import { UserService } from '../../services/user.service';
import { first, Subject, takeUntil } from 'rxjs';
import { Alerts } from '../../components/alerts/alerts';
import { AuthService } from '../../services/auth';
import { isPlatformBrowser } from '@angular/common';


@Component({
  selector: 'app-change-password',
  imports: [ 
    RouterLink,
    ReactiveFormsModule,
    Alerts
  ],
  templateUrl: './change-password.html',
  styleUrl: './change-password.scss'
})
export class ChangePassword implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(Alerts) alert!: Alerts;
  @ViewChild("verifiedEmail") verifiedEmail!:ElementRef<HTMLElement>;
  @ViewChild("verifiedCode") verifiedCode!: ElementRef<HTMLElement>;
  @ViewChild("changePassword") changePassword!:ElementRef<HTMLElement>;
  private token!: string;
  private code!: number;
  private destroy$= new Subject<void>();

  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
    private cdRef: ChangeDetectorRef,
    private readonly router: Router
  ){}

  ngOnInit(): void {
    this.loadDataStorage();
  }

  ngAfterViewInit(): void {
    this.loadVerifiedFormEmail();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // formulario de verificacion de email
  protected formVerifiedAccount = new FormGroup({
    email: new FormControl("", [ Validators.required, Validators.email ]),
  })

  protected get email(): FormControl{
    return this.formVerifiedAccount.get("email") as FormControl;
  }


  // formulario de verificacion de codigo
  protected formVerifiedCode = new FormGroup({
    first: new FormControl('', [ Validators.required, Validators.pattern(/^[0-9]$/)]),
    second: new FormControl('', [ Validators.required, Validators.pattern(/^[0-9]$/)]),
    third: new FormControl('', [ Validators.required, Validators.pattern(/^[0-9]$/)]),
    fourth: new FormControl('', [ Validators.required, Validators.pattern(/^[0-9]$/)]),
    fifth: new FormControl('', [ Validators.required, Validators.pattern(/^[0-9]$/)]),
    sixth: new FormControl('', [ Validators.required, Validators.pattern(/^[0-9]$/)]),
  });

  protected get first(): FormControl{
    return this.formVerifiedCode.get("first") as FormControl;
  }

  protected get second(): FormControl{
    return this.formVerifiedCode.get("second") as FormControl;
  }

  protected get third(): FormControl{
    return this.formVerifiedCode.get("third") as FormControl;
  }

  protected get fourth(): FormControl{
    return this.formVerifiedCode.get("fourth") as FormControl;
  }

  protected get fifth(): FormControl{
    return this.formVerifiedCode.get("fifth") as FormControl;
  }

  protected get sixth(): FormControl{
    return this.formVerifiedCode.get("sixth") as FormControl;
  }

  // formulario para cambiar la contraseña
  protected formChangePassword = new FormGroup({
    newPassword: new FormControl("", [Validators.required, Validators.minLength(8), Validators.maxLength(12)]),
    confirmPassword: new FormControl("", [ Validators.required ])
  });

  protected get newPassword(): FormControl{
    return this.formChangePassword.get("newPassword") as FormControl;
  }

  protected get confirmPassword(): FormControl{
    return this.formChangePassword.get("confirmPassword") as FormControl;
  }


  private loadDataStorage(){
    this.token = this.authService.getTokenSS!;
    this.code = this.authService.getCodeSS!;
  }

  private loadVerifiedFormEmail(){

    if( !this.token && !this.code && !this.verifiedEmail?.nativeElement.classList.contains("recovery__account__active") ){
      this.verifiedCode?.nativeElement.classList.remove("recovery__account__active");
      this.changePassword?.nativeElement.classList.remove("recovery__account__active");
      this.verifiedEmail?.nativeElement.classList.add("recovery__account__active");
    }

    if( this.token && this.code){
      this.verifiedEmail?.nativeElement.classList.remove("recovery__account__active");
      this.verifiedCode?.nativeElement.classList.add("recovery__account__active");
    }

    if( this.token && !this.code){
      this.verifiedCode?.nativeElement.classList.remove("recovery__account__active");
      this.changePassword?.nativeElement.classList.add("recovery__account__active");
    }

    this.formVerifiedAccount.reset();
    this.formVerifiedCode.reset();
    this.cdRef.detectChanges();
  }



  protected handleSubmitValidateAccount(){
    const validateAccount = this.formVerifiedAccount.value as ValidateAccount;

    this.userService.validateAccount( validateAccount )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data}) => {
          if( code !== 200 ) return this.alert.handleShowAlertDanger(message);

          this.authService.saveTokenSS( data!.token);
          this.authService.saveCodeSS( data!.code );
          this.token = data!.token;
          this.code = data!.code;
          this.loadVerifiedFormEmail();
          return this.alert.handleShowAlertSuccess( message);
        }
      );
  }


  protected handleLengthNumber( event: Event){
    let input = event.target as HTMLInputElement;
    if( input.value.length >= 1 ) input.value = input.value.charAt(0);
  }



  protected handleSubmitValidateCode(){
    const formValue = this.formVerifiedCode.value;
    let data = `${ formValue.first}${formValue.second}${formValue.third}`;
    data+=`${ formValue.fourth}${ formValue.fifth}${formValue.sixth}`;

    if(this.code !== +data) {
      sessionStorage.clear();
      this.loadDataStorage();
      this.loadVerifiedFormEmail();
      return this.alert.handleShowAlertDanger("el codigo ingresado es incorreto")
    }
    this.loadDataStorage();
    this.code = null!;
    return this.loadVerifiedFormEmail();
  }


  protected handleSubmitChangePassword(){
    const data = this.formChangePassword.value;

    this.userService.changePassword( data, this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message }) => {
          if( code === 409 ) {
            sessionStorage.clear();
            this.loadVerifiedFormEmail();
            return this.alert.handleShowAlertDanger(message);
          }

          if( code !== 201) return this.alert.handleShowAlertDanger(message);

          sessionStorage.clear();
          this.loadDataStorage();
          this.loadVerifiedFormEmail();
          
          return this.alert.handleShowAlertSuccess(message);
        }
      )
  }




}
