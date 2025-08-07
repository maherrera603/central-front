import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {newSpeciality, Speciality} from '../../models';
import {SpecialityService} from '../../services/speciality.service';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Alerts} from '../../components/alerts/alerts';
import {AuthService} from '../../services/auth';
import { Subject, Subscription, take, takeUntil } from 'rxjs';


@Component({
  selector: 'app-speciality',
  imports: [
    ReactiveFormsModule,
    Alerts
  ],
  templateUrl: './speciality.component.html',
  styleUrl: './speciality.component.scss'
})
export class SpecialityComponent implements OnInit, OnDestroy {
  @ViewChild("overlaySpeciality") overlaySpeciality!:ElementRef<HTMLElement>;
  @ViewChild(Alerts) alert!: Alerts;
  private token!:string;
  private destroy$ = new Subject<void>();
  private subscription!: Subscription;
  protected isAdmin!: boolean;
  protected specialities!: Speciality[];
  protected speciality!: Speciality;
  protected isEdit!:boolean;


  constructor(
    private readonly authService: AuthService,
    private readonly specialityService:SpecialityService,
    private cdRef: ChangeDetectorRef
  ){}

  ngOnInit(): void {
    this.token = this.authService.getTokenLS!;
    this.isAdmin = this.authService.isAdmin;
    this.findSpecialities();
  }

  ngOnDestroy(): void {
    if(this.subscription) this.subscription.unsubscribe();
  }

  protected formSpeciality = new FormGroup({
    specialityF: new FormControl("", [ Validators.required, Validators.minLength(5) ]),
    required_authorization: new FormControl("", [ Validators.required ]),
    required_order: new FormControl("", Validators.required),
    isActive: new FormControl("", Validators.required),
  });


  protected get specialityF(): FormControl{
    return this.formSpeciality.get("specialityF") as FormControl;
  }

  protected get required_authorization(): FormControl{
    return this.formSpeciality.get("required_authorization") as FormControl;
  }

  protected get required_order(): FormControl {
    return this.formSpeciality.get("required_order") as FormControl;
  }

  protected get isActive(): FormControl {
    return this.formSpeciality.get("isActive") as FormControl;
  }

  protected handleOpenAndCloseOverlay( isEdit: boolean = false ){
    this.isEdit = isEdit;
    if( this.overlaySpeciality.nativeElement.classList.contains("overlay__speciality__active") ){
      return this.overlaySpeciality.nativeElement.classList.remove("overlay__speciality__active");
    }

    return this.overlaySpeciality.nativeElement.classList.add("overlay__speciality__active");
  }

  private findSpecialities(){
    this.specialityService.findSpecialities( this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ data }) => {
        this.specialities = data!;
        this.cdRef.detectChanges();
      });
  }

  protected handleChangeFilter( event: Event ){
    const select = event.target as HTMLSelectElement;

    if( select.value === "all" ) return this.findSpecialities();

    this.specialityService.findSpecialitiesByStatus(select.value, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ data }) => {
        this.specialities = data!;
        this.cdRef.detectChanges();
      });

  }


  protected handleSubmit(){
    const data = {
      speciality: this.specialityF.value,
      required_authorization: this.required_authorization.value === "requerido",
      required_order: this.required_order.value === "requerido",
      isActive: this.isActive.value === "activo"
    } as newSpeciality;

    this.specialityService.createSpeciality(data, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data }) => {
          if( code !== 201 ) return this.alert.handleShowAlertDanger(message);

          this.specialities.push(data!);
          this.formSpeciality.reset();
          this.handleOpenAndCloseOverlay();
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }

  protected loadSpeciality( speciality: Speciality ){
    this.speciality = speciality;
    this.formSpeciality.patchValue({
      specialityF: speciality.speciality,
      required_authorization: speciality.required_authorization === true ? "requerido": "no-requerido",
      required_order: speciality.required_order === true ? "requerido": "no-requerido",
      isActive: speciality.isActive === true ? "activo" : "no-activo",
    });
    this.handleOpenAndCloseOverlay( true );
  }

  protected handleDeleteSpeciality(){
    this.specialityService.deleteSpeciality(this.speciality.id, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message }) => {
          if( code !== 200 ) return this.alert.handleShowAlertDanger(message);
          this.formSpeciality.reset();
          this.specialities = this.specialities.filter(speciality => speciality.id !== this.speciality.id);
          this.handleOpenAndCloseOverlay( false );
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }

  protected handleUpdateSpeciality(){
    const data = {
      ...this.speciality,
      speciality: this.specialityF.value,
      required_authorization: this.required_authorization.value === "requerido",
      required_order: this.required_order.value === "requerido",
      isActive: this.isActive.value === "activo"
    } as Speciality;

    this.specialityService.updateSpeciality(data, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data }) => {
          if( code !== 201 ) return this.alert.handleShowAlertDanger(message);

          const speciality = this.specialities.find( speciality => speciality.id === data!.id  ) as Speciality;
          Object.assign(speciality, data!);
          this.formSpeciality.reset();
          this.handleOpenAndCloseOverlay(false);
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }

}
