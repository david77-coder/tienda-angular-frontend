import { HttpHandlerFn, HttpRequest } from "@angular/common/http";
import { inject } from "@angular/core";
import { AuthService } from "@auth/services/auth.service";

// Se usa para interceptar todas las peticiones HTTP que hace Angular
// y añadir automáticamente el token de autorización en la cabecera "Authorization".
export function authInterceptor(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) {
  const token = inject(AuthService).token();

  console.log({token});

  const newReq = req.clone({
    headers: req.headers.append("Authorization", `Bearer ${token}`),
  });
  return next(newReq);
}

