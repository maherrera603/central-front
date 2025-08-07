import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {EmployeeService} from '../../services/employee.service';
import {User} from '../../models';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Alerts} from '../../components/alerts/alerts';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../services/auth';


@Component({
  selector: 'app-employees',
  imports: [
    ReactiveFormsModule,
    Alerts
  ],
  templateUrl: './employees.component.html',
  styleUrl: './employees.component.scss'
})
export class EmployeesComponent implements OnInit, OnDestroy {
  protected employees!: User[];
  @ViewChild("overlay", { static: true }) overlay!: ElementRef<HTMLElement>;
  @ViewChild(Alerts) alert!: Alerts;
  private destroy$ = new Subject<void>();
  private token!: string;
  protected isDelete!: boolean;
  protected employee!: User;

  constructor(
    private readonly authService: AuthService,
    private readonly employeeService: EmployeeService,
    private cdRef: ChangeDetectorRef
  ){}


  public ngOnInit(): void {
    this.token = this.authService.getTokenLS!;
    this.findEmployees();
  }

  public ngOnDestroy(): void {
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


  protected HandleOpenAndCloseOverlay( isDelete: boolean = false ){
    this.isDelete = isDelete;
    if(this.overlay.nativeElement.classList.contains("overlay__employees__active")){
      this.formSingUp.reset();
      return this.overlay.nativeElement.classList.remove("overlay__employees__active");
    }

    return this.overlay.nativeElement.classList.add("overlay__employees__active");
  }

  protected findEmployeeById( id: string|number ){
    this.employee = this.employees.find( employee => employee.id === id ) as User;
    this.formSingUp.patchValue({ ...this.employee });
    this.HandleOpenAndCloseOverlay( true );
  }

  public findEmployees(){
    this.employeeService.findEmployees( this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ data }) => {
        this.employees = data || [];
        this.cdRef.detectChanges();
      });
  }

  protected letterInitials( name: string, lastname: string ): string{
    const letters = `${name.charAt(0)}${lastname.charAt(0)}`;
    return letters;
  }

  protected handleSubmit(){
    const employee = this.formSingUp.value as User;
    this.employeeService.createEmployee( employee, this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data }) => {
          if( code !== 201 ) return this.alert.handleShowAlertDanger(message);
          this.employees.push(data!);
          this.formSingUp.reset();
          this.HandleOpenAndCloseOverlay();
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }

  protected handleDeleteEmployee( id: string|number ){
    this.employeeService.deleteEmployee(id, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message }) => {
          if( code !== 200 ) return this.alert.handleShowAlertDanger(message);
          this.alert.handleShowAlertSuccess(message);
          this.employees = this.employees.filter( employee => employee.id !== id );
          this.HandleOpenAndCloseOverlay();
          this.cdRef.detectChanges();
        }
      )
  }
}
