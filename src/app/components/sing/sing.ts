import { Component, ViewChild } from '@angular/core';
import {Login} from '../login/login';
import {Register} from '../register/register';
import {Alerts} from '../alerts/alerts';


@Component({
  selector: 'app-sing',
  imports: [
    Login,
    Register,
    Alerts
  ],
  templateUrl: './sing.html',
  styleUrl: './sing.scss'
})
export class Sing {
  @ViewChild("singUp") singUp!:Register;
  @ViewChild(Login) singIn!:Login;
  @ViewChild(Alerts, { static: true }) alertComponent!:Alerts;

  constructor(){}


  protected handleCloseSing(){
    const singComponent = document.querySelector("#content__sing") as HTMLElement;
    const registerComponent = document.querySelector("#content__register") as HTMLElement;
    const loginComponent = document.querySelector("#content__login") as HTMLElement;
    singComponent.classList.remove("content__sing__active");
    registerComponent.classList.remove("content__register__active");
    loginComponent.classList.remove("content__login__active");
    
  }
}
