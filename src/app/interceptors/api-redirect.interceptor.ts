import {
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { environment } from '../../environments/environment';
export const apiRedirectInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
) => {
  if (req.url.includes('assets/i18n/') && req.url.endsWith('.json')) {
    return next(req);
  }

  if (req.url.includes('assets/images')) {
    return next(req);
  }
  if (!req.url.startsWith('http') && !req.url.startsWith('https')) {
    // Modify the request to prepend the API Base URL
    const modifiedReq = req.clone({
      url: `${environment.apiUrl}${req.url}`,
    });

    return next(modifiedReq);
  }

  // If no token, pass the request as is
  return next(req);
};
