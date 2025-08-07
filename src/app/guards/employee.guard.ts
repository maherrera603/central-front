import {inject} from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import {AuthService} from '../services/auth';


export const employeeGuard: CanActivateFn = (route, state) => {
  const authService = inject( AuthService );
  const router = inject( Router );

  const user = authService.getUserLS!;
  const token = authService.getTokenLS!;


  if( (!user && !token) || !authService.isEmployee) {
    router.navigate([""]);
    return false;
  }

  return true;
};
