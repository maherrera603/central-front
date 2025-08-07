import { Component, Input, OnDestroy } from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {SingUp} from '../../models';
import {AuthService} from '../../services/auth';
import {Alerts} from '../alerts/alerts';
import { Subject, takeUntil } from 'rxjs';





@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register implements OnDestroy {
  @Input() alertComponent!: Alerts;
  private destroy$ = new Subject<void>();


  constructor( private readonly authService: AuthService ){}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }


  protected formSingUp = new FormGroup({
    name: new FormControl("", [ Validators.required, Validators.minLength(3) ]),
    lastname: new FormControl( "", [ Validators.required, Validators.minLength(3) ] ),
    type_document: new FormControl("", [ Validators.required ]),
    document: new FormControl("", [ Validators.required, Validators.minLength(7), Validators.maxLength(10) ]),
    phone: new FormControl("", [ Validators.required, Validators.minLength(10), Validators.maxLength(10) ]),
    email: new FormControl("", [ Validators.email, Validators.required ]),
    password: new FormControl( "", [ Validators.required, Validators.minLength(8), Validators.maxLength(12) ] )
  });

  protected get name(): FormControl {
    return this.formSingUp.get("name") as FormControl;
  }

  protected get lastname(): FormControl {
    return this.formSingUp.get("lastname") as FormControl;
  }

  public get typeDocument(): FormControl {
    return this.formSingUp.get("type_document") as FormControl;
  }

  protected get document(): FormControl {
    return this.formSingUp.get("document") as FormControl;
  }

  protected get phone(): FormControl{
    return this.formSingUp.get("phone") as FormControl;
  }

  protected get email(): FormControl {
    return this.formSingUp.get("email") as FormControl;
  }

  protected get password(): FormControl {
    return this.formSingUp.get("password") as FormControl;
  }

  protected handleChangeToLogin(){
    const registerComponent = document.querySelector("#content__register") as HTMLElement;
    const loginComponent = document.querySelector("#content__login") as HTMLElement;
    registerComponent.classList.remove("content__register__active");
    loginComponent.classList.add("content__login__active");
  }


  protected handleSubmit(){
    const data = this.formSingUp.value as SingUp;
    this.authService.singUp(data)
      .pipe(takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, status }) => {
          if( code === 201 ) {
            this.handleResetForm();
            return this.alertComponent.handleShowAlertSuccess(message)
          }
          return this.alertComponent.handleShowAlertDanger(message);
        }
      );
  }

  public handleResetForm(){
    this.formSingUp.reset();
  }
}
