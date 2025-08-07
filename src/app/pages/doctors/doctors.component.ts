import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {DoctorsService} from '../../services/doctors.service';
import {Doctor, newDoctor, Speciality} from '../../models';
import {SpecialityService} from '../../services/speciality.service';
import {Alerts} from '../../components/alerts/alerts';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../services/auth';


@Component({
  selector: 'app-doctors',
  imports: [
    ReactiveFormsModule,
    Alerts
  ],
  templateUrl: './doctors.component.html',
  styleUrl: './doctors.component.scss'
})
export class DoctorsComponent implements OnInit, OnDestroy{
  @ViewChild("popup") popup!:ElementRef<HTMLElement>;
  @ViewChild(Alerts) alert!: Alerts;
  private destroy$ = new Subject<void>();
  private token!:string;
  protected specialities!: Speciality[];
  protected doctors!: Doctor[];
  protected doctor!: Doctor;
  protected isEdit!: boolean;



  constructor(
    private readonly authService: AuthService,
    private readonly doctorService: DoctorsService,
    private readonly specialityService: SpecialityService,
    private cdRef: ChangeDetectorRef
  ){}

  ngOnInit(): void {
    this.token = this.authService.getTokenLS!;
    this.findDoctors();
    this.findSpecialities();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected handleOpenAndClosePopup( isEdit: boolean = false ){
    this.isEdit = isEdit;
    if( this.popup.nativeElement.classList.contains("overlay__doctors__active") ){
      return this.popup.nativeElement.classList.remove("overlay__doctors__active");
    }
    return this.popup.nativeElement.classList.add("overlay__doctors__active");
  }
  
  private findDoctors(){
    this.doctorService.findDoctors( this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ data }) => {
        this.doctors = data!;
        this.cdRef.detectChanges();
      });
  }

  private findSpecialities(){
    this.specialityService.findSpecialities( this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ data }) => {
        this.specialities = data!;
        this.cdRef.detectChanges();
      });
  }


  protected form = new FormGroup({
    name: new FormControl("",[ Validators.required, Validators.minLength(3) ]),
    lastname: new FormControl("", [Validators.required, Validators.minLength(3)]),
    type_document: new FormControl("", Validators.required),
    document: new FormControl("", [Validators.required, Validators.minLength(7)]),
    speciality: new FormControl("", Validators.required)
  });

  protected get name(): FormControl{
    return this.form.get("name") as FormControl;
  }

  protected get lastname(): FormControl {
    return this.form.get("lastname") as FormControl;
  }

  protected get typeDocument(): FormControl{
    return this.form.get("type_document") as FormControl;
  }

  protected get document(): FormControl{
    return this.form.get("document") as FormControl;
  }

  protected get speciality(): FormControl{
    return this.form.get("speciality") as FormControl;
  }

  protected letterInitials( doctor: Doctor ): string{
    return doctor.name.charAt(0) + doctor.lastname.charAt(0);
  }

  protected handleSubmit(){
    const data = this.form.value as newDoctor;

    this.doctorService.createDoctor( data, this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data }) => {
          if( code !== 201 ) return this.alert.handleShowAlertDanger(message);

          this.form.reset();
          this.doctors.push( data! );
          this.handleOpenAndClosePopup();
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );

  }


  protected handleLoadDoctor( doctor: Doctor ){
    this.doctor = doctor;
    this.form.patchValue({ ...doctor, speciality: doctor.specialityId as string });
    this.handleOpenAndClosePopup( true );
  }

  protected handleUpdateDoctor(){
    const doctor = { ...this.doctor, ...this.form.value } as Doctor;

    this.doctorService.updateDoctor(doctor, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data }) => {
          if( code !== 201 ) return this.alert.handleShowAlertDanger(message);

          const doctor = this.doctors.find(d => d.id === data!.id);
          Object.assign(doctor!, data!);

          this.form.reset();
          this.handleOpenAndClosePopup(false);
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }


  protected handleDeleteDoctor(){
    this.doctorService.deleteDoctor(this.doctor.id, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message }) => {
          if( code !== 200 ) return this.alert.handleShowAlertDanger(message);

          this.doctors = this.doctors.filter( doctor => doctor.id !== this.doctor.id );
          this.form.reset();
          this.handleOpenAndClosePopup(false);
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }

  protected handleSearchDoctor( event: Event ){
    const input = event.target as HTMLInputElement;
    if( input.value.length < 6 ) return this.findDoctors();
    this.doctorService.findDoctorByDocument(input.value, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data }) => {
          if(code !== 200) return this.alert.handleShowAlertDanger(message);
          this.doctors = [ data! ];
          this.cdRef.detectChanges();
        }
      )
  }

}
