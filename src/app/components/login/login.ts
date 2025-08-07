import { Component, Input, OnDestroy, ViewChild } from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {SingIn} from '../../models';
import {Alerts} from '../alerts/alerts';
import {AuthService} from '../../services/auth';
import {Router, RouterLink} from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login implements OnDestroy {
  @Input() alertComponent!: Alerts;
  @Input() handleCloseSing!: () => void;
  private destroy$ = new Subject<void>();

  constructor( private readonly authService:AuthService, private readonly router: Router ){}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected formSingIn = new FormGroup({
    email: new FormControl("", [Validators.required, Validators.email]),
    password: new FormControl("", [Validators.required, Validators.minLength(8), Validators.maxLength(12)])
  });

  protected get email(): FormControl {
    return this.formSingIn.get("email") as FormControl;
  }

  protected get password(): FormControl {
    return this.formSingIn.get("password") as FormControl;
  }

  public handleResetForm() {
    this.formSingIn.reset();
  }

  protected handleChangeToRegister(){
    const registerComponent = document.querySelector("#content__register") as HTMLElement;
    const loginComponent = document.querySelector("#content__login") as HTMLElement;
    loginComponent.classList.remove("content__login__active");
    registerComponent.classList.add("content__register__active");
  }

  protected handleSubmit(){
    const data = this.formSingIn.value as SingIn;
    this.authService.singIn( data )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data }) => {

          if( code !== 200 ) return this.alertComponent.handleShowAlertDanger(message);


          this.authService.saveUserLS( data!.user );
          this.authService.saveTokenLs( data!.token );
          this.handleResetForm();
          this.alertComponent.handleShowAlertSuccess(message);
          this.redirectToPage(data!.user.role)
          return this.handleCloseSing();
        }
      )
  }

  private redirectToPage( role: string ){
    switch (role) {
      case "ADMIN_ROLE":
        this.router.navigate(["admin"]);
        break;
      case "EMPLOYEE_ROLE":
        this.router.navigate(["funcionario"]);
        break;
      case "USER_ROLE":
        this.router.navigate(["usuario"]);
        break;
      default:
        this.authService.resetLS();
        this.router.navigate([""]);
        break;
    }
  }

}
