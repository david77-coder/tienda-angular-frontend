import { inject } from '@angular/core';
import { CanMatchFn, Route, Router, UrlSegment } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { firstValueFrom } from 'rxjs';

export const NotAuthenticatedGuard: CanMatchFn =async (
  route: Route,
  segments: UrlSegment[]
) => {
 const authService = inject(AuthService);
 const router = inject(Router);
 //firstValueFrom nos permite manda un observable y esperar a que emita un valor
 const isAuthenticated = await firstValueFrom(authService.checkStatus())

 if(isAuthenticated){
  router.navigateByUrl('/');
  return false
 }

   return true;
}
