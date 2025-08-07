import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {RelativesService} from '../../services/relatives.service';
import {AuthService} from '../../services/auth';
import {NewRelative, Relative, User} from '../../models';
import {Alerts} from '../../components/alerts/alerts';
import { Subject, takeUntil } from 'rxjs';


@Component({
  selector: 'app-relatives',
  imports: [
    ReactiveFormsModule,
    Alerts
  ],
  templateUrl: './relatives.component.html',
  styleUrl: './relatives.component.scss'
})
export class RelativesComponent implements OnInit, OnDestroy {
  @ViewChild("overlay") overlay!: ElementRef<HTMLElement>;
  @ViewChild(Alerts) alert!:Alerts;
  private destroy$ = new Subject<void>();
  private token!:string;
  protected isEdit!:boolean;
  protected user!:User;
  protected relatives!: Relative[];
  protected relative!: Relative;

  constructor(
    private readonly authService: AuthService,
    private readonly relativeService:RelativesService,
    private cdRef: ChangeDetectorRef
  ){}

  ngOnInit(): void {
    this.user = this.authService.getUserLS!;
    this.token = this.authService.getTokenLS!;
    this.findRelatives();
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
    phone: new FormControl("", [ Validators.required, Validators.minLength(10), Validators.maxLength(10) ])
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

  private findRelatives(){
    this.relativeService.findRelativeByUser(this.user.id, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ data }) => {
        this.relatives = data!;
        this.cdRef.detectChanges();
      });
  }

  protected HandleOpenAndCloseOverlay( isEdit: boolean = false ){
    this.isEdit = isEdit;
    if( this.overlay.nativeElement.classList.contains("overlay__relatives__active") ){
      this.form.reset();
      return this.overlay.nativeElement.classList.remove("overlay__relatives__active");
    }

    return this.overlay.nativeElement.classList.add("overlay__relatives__active");
  }

  protected letterInitials( relative: Relative ): string{
    const name = relative.name.charAt(0);
    const lastname = relative.lastname.charAt(0);
    return name + lastname;
  }

  protected handleSubmit(){
    const data = this.form.value as NewRelative;
    this.relativeService.createRelative( data, this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data }) => {
          if( !data ) return this.alert.handleShowAlertDanger(message);

          this.relatives.push( data! );
          this.HandleOpenAndCloseOverlay(false);
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }

  protected handleLoadFormUpdate( relative: Relative ){
    this.relative = relative;
    this.form.patchValue({...relative});
    this.HandleOpenAndCloseOverlay(true);
  }

  protected handleUpdateRelative(){
    const data = { ...this.relative, ...this.form.value } as Relative;

    this.relativeService.updateRelative(data, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ message, data }) => {
          if(!data) return this.alert.handleShowAlertDanger(message);

          const relative = this.relatives.find(relative => relative.id === data!.id);
          Object.assign(relative!, data);

          this.HandleOpenAndCloseOverlay(false);
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }

  protected handleDeleteRelative(){
    this.relativeService.deleteRelative(this.relative.id, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message }) => {
            if( code !== 200 ) return this.alert.handleShowAlertDanger(message);
            this.HandleOpenAndCloseOverlay(false);
            this.relatives = this.relatives.filter( relative => relative.id !== this.relative.id );
            this.cdRef.detectChanges();
            return this.alert.handleShowAlertSuccess(message);
        }
      );
  }
}
