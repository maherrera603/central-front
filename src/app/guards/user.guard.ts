import { CanActivateFn, Router } from '@angular/router';
import {AuthService} from '../services/auth';
import {inject} from '@angular/core';


export const userGuard: CanActivateFn = (route, state) => {
  const authService = inject( AuthService );
  const router = inject( Router );

  const user = authService.getUserLS!;
  const token = authService.getTokenLS!;


  if( (!user && !token) || !authService.isUser) {
    router.navigate([""]);
    return false;
  }

  return true;
};
