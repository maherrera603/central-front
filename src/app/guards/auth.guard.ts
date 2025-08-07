import {inject} from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import {AuthService} from '../services/auth';


export const AuthGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject( Router );

  const user = authService.getUserLS;

  switch (user?.role) {
    case "ADMIN_ROLE":
      router.navigate(["admin"]);
      break;
    case "EMPLOYEE_ROLE":
      router.navigate(["funcionario"])
      break;
    case "USER_ROLE":
      router.navigate(["usuario"])
      break;
    default:
      authService.resetLS();
      return true;
  }

  return true;
};
