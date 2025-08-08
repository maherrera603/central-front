import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideStore } from '@ngrx/store';
import { authReducer } from './reducers';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideEffects } from '@ngrx/effects';

import { SocketIoConfig, provideSocketIo } from 'ngx-socket-io';
import { Envs } from './config';


const config: SocketIoConfig = { url: Envs.envs.WS_URL, options: { path: "/socket.io"} };

export const appConfig: ApplicationConfig = {
  providers: [
    
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideHttpClient(withFetch()),
    provideRouter(routes),
    provideRouter(routes), provideClientHydration(withEventReplay()),
    provideSocketIo( config ),
    provideEffects(),
    provideStore({
      'auth': authReducer
    }),
  ]
};
