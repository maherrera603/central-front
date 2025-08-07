import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './components/header/header';
import { FooterComponent } from './components/footer/footer.component';
import { Sing } from './components/sing/sing';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    Header,
    Sing,
    FooterComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected title = 'central_front';
}
