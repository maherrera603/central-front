import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {AuthService} from '../../services/auth';
import {User} from '../../models';
import {MenuService} from '../../services/menu.service';
import {Subject, takeUntil} from 'rxjs';
import {CommonModule} from '@angular/common';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements OnInit, OnDestroy {
  protected user!: User | null;
  protected isAdmin!: boolean;
  protected isUser!: boolean;
  protected isEmployee!: boolean;
  protected currentClass!:string;
  @ViewChild(HTMLElement, { static: true }) navbar!: ElementRef<HTMLElement>;
  private destroy$ = new Subject<void>();

  constructor(
    private readonly authService: AuthService,
    private readonly menuService: MenuService,
  ){}

  ngOnInit(): void {
    this.loadData();
    this.handleOpenNavbar();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadData(){
    this.user = this.authService.getUserLS;
    this.isAdmin = this.authService.isAdmin;
    this.isEmployee = this.authService.isEmployee;
    this.isUser = this.authService.isUser;
  }

  public handleOpenNavbar(){
    this.menuService.classToggle$
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( classname  => this.currentClass = classname);
  }

  public handleCloseNavbar(){
    this.menuService.toggleClass("")
  }




}
