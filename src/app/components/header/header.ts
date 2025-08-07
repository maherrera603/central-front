import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { toSignal } from "@angular/core/rxjs-interop";
import {AuthService} from '../../services/auth';
import {User} from '../../models';
import {Store} from '@ngrx/store';
import {AuthState} from '../../reducers';
import {Router} from '@angular/router';
import {NavbarComponent} from '../navbar/navbar.component';
import {MenuService} from '../../services/menu.service';
import { WebsocketsService } from '../../services/websockets.service';


@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header implements OnInit {
  protected user!: User | null;
  protected token!: string | null;
  private readonly store = inject(Store<{ auth: AuthState }>);
  protected isLoggedIn = toSignal( this.store.select( state => state.auth.isLoggedIn ) );
  @ViewChild(NavbarComponent) navbar!: NavbarComponent;


  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly menuService: MenuService,
    private readonly wsService: WebsocketsService
  ){}

  ngOnInit(): void {
    this.user = this.authService.getUserLS;
    this.token = this.authService.getTokenLS;
  }

  protected handleOpenSing(){
    const singComponent = document.querySelector("#content__sing") as HTMLElement;
    const loginComponent = document.querySelector("#content__login") as HTMLElement;
    singComponent.classList.add("content__sing__active");
    loginComponent.classList.add("content__login__active");
  }

  public handleCloseSing(){
    this.wsService.emit('logout-user', this.authService.getUserLS!);
    this.authService.resetLS();
    this.router.navigate([""]);
  }

  protected handleOpenNavbar(){
    this.menuService.toggleClass("navbar__active")
  }

}
