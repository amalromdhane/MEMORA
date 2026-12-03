import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '@env/environment';

/** Extension point: add auth tokens, language headers or global error handling here. */
export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) return next(req);
  return next(req.clone({ setHeaders: { Accept: 'application/json' } }));
};
