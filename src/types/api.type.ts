export interface IMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface IErrorSource {
  path: string;
  message: string;
}

/** Envelope returned by every API call (backend `sendResponse`); `status` is the HTTP status, added by fetchWithAuth. */
export interface IApiResponse<T> {
  success: boolean;
  statusCode?: number;
  status?: number;
  message: string;
  meta?: IMeta;
  data: T;
  errorSources?: IErrorSource[];
}
