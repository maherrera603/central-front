import { ChangeDetectorRef, Component, ElementRef, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import {AuthService} from '../../services/auth';
import {QuoteService} from '../../services/quote.service';
import {Doctor, Quote, User} from '../../models';
import {DoctorsService} from '../../services/doctors.service';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Alerts} from '../../components/alerts/alerts';
import { Subject, takeUntil } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { WebsocketsService } from '../../services/websockets.service';




@Component({
  selector: 'app-quotes',
  imports: [
    ReactiveFormsModule,
    Alerts
  ],
  templateUrl: './quotes.component.html',
  styleUrl: './quotes.component.scss'
})
export class QuotesComponent implements OnInit, OnDestroy {
  @ViewChild("overlay") overlay!: ElementRef<HTMLElement>;
  @ViewChild(Alerts) alert!: Alerts;
  private destroy$ = new Subject<void>();
  private token!:string;
  protected isUser!:boolean;
  protected isEmployee!:boolean;
  protected isPending!:boolean;
  protected isCanceled!: boolean;
  protected user!:User;
  protected quotes!: Quote[];
  protected quote: Quote;
  protected doctors!: Doctor[];

  constructor(
    private readonly authService: AuthService,
    private readonly quoteService: QuoteService,
    private readonly doctorService: DoctorsService,
    private cdRef: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object,
    private readonly webService: WebsocketsService,
  ){
    this.quote  = {} as Quote;
  }

  ngOnInit(): void {
    if(isPlatformBrowser(this.platformId)){
      this.user = this.authService.getUserLS!;
      this.token = this.authService.getTokenLS!;
      this.isUser = this.authService.isUser;
      this.isEmployee = this.authService.isEmployee;
      this.findQuotes();
      this.listenEventsWS();

    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected form = new FormGroup({
    doctor: new FormControl( "", Validators.required ),
    dateQuote: new FormControl("", Validators.required)
  });


  protected get doctor(): FormControl{
    return this.form.get("doctor") as FormControl;
  }

  protected get dateQuote(): FormControl{
    return this.form.get("dateQuote") as FormControl;
  }

  protected formDeleteSoft = new FormGroup({
    observations: new FormControl("", [ Validators.required, Validators.minLength(10)]),
  });

  protected get observations(): FormControl{
    return this.formDeleteSoft.get("observations") as FormControl;
  }

  private listenEventsWS(){
    this.listenEventNewQuote();
    this.listenEventUpdateQuote();
    this.listenEventDeleteSoftQuote();
  }

  private listenEventNewQuote(){
    if( this.isEmployee){
      this.webService.listen('new-quote')
        .pipe( takeUntil( this.destroy$ ))
        .subscribe(
          ( response: Quote) =>{
            this.quotes.unshift( response );
            this.cdRef.detectChanges();
          }
        )
    }
  }

  private listenEventUpdateQuote(){
    
    this.webService.listen('update-quote-user')
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ quote }: { quote: Quote}) => {
          const data = this.quotes.find( q => q.id === quote.id);
          Object.assign( data!, quote!);
          this.cdRef.detectChanges();

        }
      )
  }

  private listenEventDeleteSoftQuote(){
    if(this.isEmployee){
      this.webService.listen("delete-soft-quote-user")
        .pipe( takeUntil( this.destroy$ ))
        .subscribe(
          ({ quote }: { quote: Quote}) => {
            const data = this.quotes.find( q => q.id === quote.id);
            Object.assign(data!, quote!);
            this.cdRef.detectChanges();
          }
        );
    }
  }

  private findQuotes(){
    ( this.isEmployee ) && this.findQuotesAll();
    ( this.isUser ) && this.findQuotesByUser();
  }

  private findQuotesAll(){
    this.quoteService.findQuotes( this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ data }) => {
        this.quotes = data!;
        this.cdRef.detectChanges();
      });
  }

  private findQuotesByUser(){
    this.quoteService.findQuotesByUser(this.user.id, this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ data }) => {
        this.quotes = data!;
        this.cdRef.detectChanges();
      });
  }

  protected handleOpenAndCloseOverlay(){
    if(this.overlay.nativeElement.classList.contains("overlay__quotes__active")){
      return this.overlay.nativeElement.classList.remove("overlay__quotes__active");
    }
    
    this.cdRef.detectChanges();
    return this.overlay.nativeElement.classList.add("overlay__quotes__active");
  }

  protected letterInitials( { name, lastname }: Quote ): string{
    return name.charAt(0) + lastname.charAt(0);
  }

  protected handleLoadQuoteData( quote: Quote ){
    this.quote = quote;
    if(this.isEmployee) this.loadDoctorsBySpeciality(this.quote.specialityId);
    this.isPending = quote.status === "pending";
    this.isCanceled = quote.status === "delete";
    this.form.patchValue({ doctor: quote.doctorId, dateQuote: new Date( quote.date! ).toLocaleDateString() })
    this.handleOpenAndCloseOverlay();
  }

  protected handleFindQuoteByDocument( event: Event) {
    const { value } = event.target as HTMLInputElement;
    if( value.length > 0){
      this.quoteService.findQuoteByDocument( value, this.token)
        .pipe( takeUntil( this.destroy$ ))
        .subscribe( ({ data }) => {
          this.quotes = data!;
          this.cdRef.detectChanges();
        });
    }else{
      this.findQuotes()
    }
  }

  protected loadDoctorsBySpeciality( specialityId: string| number ){
    this.doctorService.findDoctorBySpeciality(specialityId, this.token )
      .pipe( takeUntil( this.destroy$ ))
      .subscribe( ({ data }) => {
        this.doctors = data!;
        this.cdRef.detectChanges();
      });
  }


  protected formatDate( date: string|undefined ): string{
    if( date )  return date!.replace("T", " ").replace(".000Z", "");
    return date!;
  }

  protected readStatus( status: string ): string{
    return [
      { id: "confirm", status: "confirmada" },
      { id: "pending", status: "pendiente" },
      { id: "delete", status: "cancelada"}
    ].find( s => s.id === status )!?.status;
  }

  protected handleSubmit(){
    const [ date, hour ] = this.dateQuote.value.toString().split("T");
    const data = { ...this.quote, doctorId: this.doctor.value, date: `${ date }T${hour}:00.000Z` } as Quote;

    this.quoteService.updateQuote(data, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message, data }) => {
          if(code !== 201) return this.alert.handleShowAlertDanger(message);

          const quote = this.quotes.find(quote => quote.id === data!.id);
          Object.assign(quote!, data!)

          this.form.reset();
          this.handleOpenAndCloseOverlay();
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }

  protected handleSubmitDelete(){
    const data = { ...this.quote, ...this.formDeleteSoft.value } as Quote;
    this.quoteService.deleteQuoteSoft(data, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, data, message}) => {
          if(code !== 201) return this.alert.handleShowAlertDanger(message);

          this.quotes = this.quotes.filter(quote => quote.id !== data!.id);
          this.formDeleteSoft.reset();
          this.handleOpenAndCloseOverlay();
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess( message);
        }
      );
  }

  protected handleDeleteQuote(){
    this.quoteService.deleteQuote( this.quote, this.token)
      .pipe( takeUntil( this.destroy$ ))
      .subscribe(
        ({ code, message }) => {
          if( code !== 200) return this.alert.handleShowAlertDanger(message);

          this.quotes = this.quotes.filter( quote => quote.id !== this.quote.id);
          this.handleOpenAndCloseOverlay();
          this.cdRef.detectChanges();
          return this.alert.handleShowAlertSuccess(message);
        }
      );
  }
}
