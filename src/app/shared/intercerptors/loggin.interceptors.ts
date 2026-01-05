import { HttpEvent, HttpEventType, HttpHandlerFn, HttpRequest } from "@angular/common/http";
import { Observable, tap } from "rxjs";




//un interceptor es una funcion(o clase) que intercepta todas las peticiones http que
//tu aplicacion envia y tambien todas las respuestas que recibe
export function loggingInterceptor(
   req: HttpRequest<unknown>,
   //este next es lo que vamos a tener que llamar para que siga ejecutandose el procedimiento.
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
  return next(req).pipe(tap(event => {
    if (event.type === HttpEventType.Response) {
      console.log(req.url, 'returned a response with status', event.status);
    }
  }));
}
