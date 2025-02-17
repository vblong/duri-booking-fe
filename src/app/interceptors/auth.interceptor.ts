import {
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
) => {
  const token = localStorage.getItem('token');

  // Clone the request and add the Authorization header if token exists
  if (token) {
    const newReq = req.clone({
      headers: req.headers.append('authorization', `Bearer ${token}`),
    });
    return next(newReq);
  }

  // If no token, pass the request as is
  return next(req);
};
