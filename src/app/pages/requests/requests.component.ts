import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Alerts} from '../../components/alerts/alerts';
import {Eps, Quote, Relative, Speciality, User} from '../../models';
import {AuthService} from '../../services/auth';
import {RelativesService} from '../../services/relatives.service';
import {EpsService} from '../../services/eps.service';
import {SpecialityService} from '../../services/speciality.service';
import {QuoteService} from '../../services/quote.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-requests',
  imports: [
    ReactiveFormsModule,
    Alerts
  ],
  templateUrl: './requests.component.html',
  styleUrl: './requests.component.scss'
})
export class RequestsComponent implements OnInit, OnDestroy {
  @ViewChild("overlay") overlay!: ElementRef<HTMLElement>;
  @ViewChild(Alerts) alert!: Alerts;
  private token!: string;
  private destroy$ = new Subject<void>();
  protected user!: User;
  protected relatives!: Relative[];
  protected epss!:Eps[];
  protected specialities!:Speciality[];


  constructor(
    private readonly authService: AuthService,
    private readonly relativeService: RelativesService,
    private readonly epsService: EpsService,
    private readonly specialityService: SpecialityService,
    private readonly quoteService: QuoteService,
    private cdRef: ChangeDetectorRef
  ){}

  ngOnInit(): void {
    
    this.user = this.authService.getUserLS!;
    this.token = this.authService.getTokenLS!;
    this.findRelativesByUser();
    this.findEps();
    this.findSpeciality();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected form = new FormGroup({
    name: new FormControl("", [ Validators.required, Validators.minLength(3) ]),
    lastname: new FormControl( "", [ Validators.required, Validators.minLength(3) ] ),
    type_document: new FormControl("", [ Validators.required ]),
    document: new FormControl("", [ Validators.required, Validators.minLength(6), Validators.maxLength(10) ]),
    phone: new FormControl("", [ Validators.required, Validators.minLength(10), Validators.maxLength(10) ]),
    eps: new FormControl("", Validators.required),
    speciality: new FormControl("", Validators.required)
  });

  protected get name():FormControl{
    return this.form.get("name") as FormControl;
  }

  protected get lastname(): FormControl {
    return this.form.get("lastname") as FormControl;
  }

  protected get type_document(): FormControl{
    return this.form.get("type_document") as FormControl;
  }

  protected get document(): FormControl{
    return this.form.get("document") as FormControl;
  }

  protected get phone(): FormControl {
    return this.form.get("phone") as FormControl;
  }

  protected get eps(): FormControl{
    return this.form.get("eps") as FormControl;
  }

  protected get speciality(): FormControl {
    return this.form.get("speciality") as FormControl;
  }

  public findRelativesByUser(){
    this.relativeService.findRelativeByUser(this.user.id, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ data }) =>{ 
        this.relatives = data!;
        this.cdRef.detectChanges();
      });
  }

  protected letterInitials( {name, lastname}: Relative ): string{
    return name.charAt(0) + lastname.charAt(0);
  }

  protected handleOpenAndCloseOverlay(){
    if( this.overlay.nativeElement.classList.contains("overlay__request__active") ){
      this.form.reset();
      return this.overlay.nativeElement.classList.remove("overlay__request__active");
    }

    return this.overlay.nativeElement.classList.add("overlay__request__active");
  }

  protected handleLoadDataUser(){
    this.form.patchValue({ ...this.user });
    this.handleOpenAndCloseOverlay();
  }

  protected handleLoadDataRelative( relative:Relative ){
    this.form.patchValue({ ...relative });
    this.handleOpenAndCloseOverlay();
  }


  private findEps(){
    this.epsService.findEpsByStatus("true", this.token)
      .pipe( takeUntil( this.destroy$))
      .subscribe( ({data}) => {
        this.epss = data!;
        this.cdRef.detectChanges();
      });
  }

  private findSpeciality(){
    this.specialityService.findSpecialitiesByStatus("true", this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ data }) => {
        this.specialities = data!;
        this.cdRef.detectChanges();
      });
  }

  protected handleSubmit(){
    const data = this.form.value as Quote;
    this.quoteService.createQuote(data, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message }) => {
          if( code !== 201 ) return this.alert.handleShowAlertDanger(message);
          this.handleOpenAndCloseOverlay();
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }
}
