import { ChangeDetectorRef, Component, ElementRef, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import {Eps } from '../../models/eps.interface';
import {EpsService} from '../../services/eps.service';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Alerts} from '../../components/alerts/alerts';
import {AuthService} from '../../services/auth';
import { Subject, take, takeUntil } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';


@Component({
  selector: 'app-eps',
  imports: [
    ReactiveFormsModule,
    Alerts
  ],
  templateUrl: './eps.component.html',
  styleUrl: './eps.component.scss'
})
export class EpsComponent implements OnInit, OnDestroy {
  protected eps!:Eps[];
  protected epsOnly!: Eps;
  @ViewChild(Alerts) alert!: Alerts;
  @ViewChild("overlayEps") overlayEps!: ElementRef<HTMLElement>;
  private destroy$ = new Subject<void>();
  private token!:string;
  protected isDelete!: boolean;
  protected isAdmin!: boolean;

  constructor(
    private readonly authService: AuthService,
    private readonly epsService: EpsService,
    @Inject(PLATFORM_ID) private platformId:Object,
    private cdRef: ChangeDetectorRef
  ){}

  public ngOnInit(): void {
    this.token = this.authService.getTokenLS!;
    if( isPlatformBrowser( this.platformId)){
      this.findEps();
      this.isAdmin = this.authService.isAdmin;
    }
  }

  public ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected formEps = new FormGroup({
    name: new FormControl("", [Validators.required, Validators.minLength(5)]),
    status: new FormControl("", Validators.required)
  });

  protected get name(): FormControl{
    return this.formEps.get("name") as FormControl;
  }

  protected get status(): FormControl{
    return this.formEps.get("status") as FormControl;
  }

  private findEps(){
    this.epsService.findEps( this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ data }) => {
          this.eps = data || [];
          this.cdRef.detectChanges();
        }
      );
  }

  protected findEpsById( id: string|number ){
    this.epsOnly = this.eps.find(eps => eps.id === id)!;
    this.handleOpenAndCloseForm(true);

    this.formEps.patchValue({
      name: this.epsOnly?.eps,
      status: `${this.epsOnly?.isActive}`
    });
  }

  protected handleOpenAndCloseForm( isDelete: boolean = false ){
    this.isDelete = isDelete;
    if( this.overlayEps.nativeElement.classList.contains("overlay__eps__active") ){
      this.formEps.reset();
      return this.overlayEps.nativeElement.classList.remove("overlay__eps__active");
    }

    return this.overlayEps.nativeElement.classList.add("overlay__eps__active");
  };

  protected handleSubmit(){
    const eps = { eps: this.name.value, isActive: this.status.value === "true"  } as Eps;

    this.epsService.createEps(eps, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ code, message, data }) => {
        if( code !== 201 ) return this.alert.handleShowAlertDanger(message);

        this.eps.push(data!);
        this.handleOpenAndCloseForm();
        this.cdRef.detectChanges();
        return this.alert.handleShowAlertSuccess(message);
      });
  }

  protected handleUpdateEps(){
    const eps = {
      ...this.epsOnly,
      eps: this.name.value,
      isActive: this.status.value === "true"
    } as Eps;

    this.epsService.updateEps( eps, this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data }) => {
          if( code !== 201 ) return this.alert.handleShowAlertDanger(message);

          const eps = this.eps.find(eps => eps.id === data!.id ) as Eps;
          Object.assign( eps, data!);

          this.handleOpenAndCloseForm(false);
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }

  protected handleDeleteEps( id: string|number ){
    this.epsService.deleteEps(id, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message }) => {
          if( code !== 200 ) return this.alert.handleShowAlertDanger(message);

          this.eps = this.eps.filter( eps => eps.id !== id );
          this.handleOpenAndCloseForm(false);
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }


  protected handleChangeSearch( { target }: Event ){
    const search = target as HTMLSelectElement;
    if( search.value === "all" ) return this.findEps();

    this.epsService.findEpsByStatus(search.value, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ data }) => {
          this.eps = data || [];
          this.cdRef.detectChanges();
        }
      );
  }

}
