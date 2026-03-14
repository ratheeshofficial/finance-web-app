import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type CancelTokenSource,
} from "axios";
import { PREF_KEYS } from "../constant/PreferenceKeys";
// import managedProfileProvider from '../store/managed_profile/managed_profile.store';
import { SimpleEventEmitter } from "./simple_event_emitter.service";
import managedProfileProvider from "../stores/managed_profile/managed_profile.store";

export interface IAPIResponse<T> {
  timestamp: string;
  statusCode: number;
  data: T;
}

interface RequestOptions {
  pathParams?: Record<string, string | number>;
  queryParams?: Record<string, string | number | boolean | null | undefined>;
  data?: unknown;
  formData?: Record<string, File | Blob | string>;
  headers?: Record<string, string>;
}

export function storeAccessToken(token: string) {
  const encryptedToken = btoa(token);
  localStorage.setItem(PREF_KEYS.accessToken, encryptedToken);
}

export function getAccessToken(): string | null {
  const token = localStorage.getItem(PREF_KEYS.accessToken);
  if (!token) return null;
  return atob(token);
}

export function clearAccessToken() {
  localStorage.removeItem(PREF_KEYS.accessToken);
  //   localStorage.removeItem(PREF_KEYS.newUser);
  //   localStorage.removeItem(PREF_KEYS.mobileEmbedded);
}

export class RequestCancelledError extends Error {
  constructor(message: string = "Request was cancelled") {
    super(message);
    this.name = "RequestCancelledError";
  }
}

export interface TokenGetter {
  getAccessToken: () => string | null;
}

export interface ManagedProfileHeadersGetter {
  getManagedProfileHeaders: () => Record<string, string> | null;
}

export function handleAPIError(error: unknown, cb: (err: unknown) => void) {
  if (error instanceof RequestCancelledError) {
    return;
  }

  return cb(error);
}

export class ApiService {
  private axiosInstance: AxiosInstance;
  private cancelTokenSources: Map<string, CancelTokenSource> = new Map();
  private eventEmitter: SimpleEventEmitter = new SimpleEventEmitter();
  private activeGetRequests: Map<string, CancelTokenSource> = new Map();
  private tokenGetter: TokenGetter;

  constructor(baseURL: string, tokenGetter: TokenGetter) {
    this.axiosInstance = axios.create({ baseURL });
    this.tokenGetter = tokenGetter;

    this.setupCancellationListeners();
    this.setupInterceptors();
  }

  public cancelRequest(requestId: string): void {
    const source = this.cancelTokenSources.get(requestId);
    if (source) {
      source.cancel("Request cancelled by user");
      this.cancelTokenSources.delete(requestId);
    }
  }

  public cancelAllRequests(): void {
    this.cancelTokenSources.forEach((source) => {
      source.cancel("All requests cancelled by user");
    });
    this.cancelTokenSources.clear();
  }

  public async get(
    url: string,
    options: RequestOptions = {},
  ): Promise<AxiosResponse> {
    const preparedURL = prepareURL(url, options);
    this.cancelDuplicateGetRequests(preparedURL);
    return this.request({ method: "GET", url: preparedURL });
  }

  public async post(
    url: string,
    options: RequestOptions = {},
  ): Promise<AxiosResponse> {
    const preparedURL = prepareURL(url, options);

    let dataToSend: unknown | FormData = options.data;
    const headers: Record<string, string> = options.headers || {};

    // If formData is present, convert it to actual FormData and adjust headers
    if (options.formData && Object.keys(options.formData).length > 0) {
      const formData = new FormData();
      Object.entries(options.formData).forEach(([key, value]) => {
        // For File objects, pass the filename as the third parameter
        formData.append(key, value as File);
      });
      dataToSend = formData;

      // Axios will automatically set correct multipart boundaries, so we should NOT set Content-Type manually here
      // Remove any previously set content-type header
      delete headers["Content-Type"];
    }

    return this.request({
      method: "POST",
      url: preparedURL,
      data: dataToSend,
      headers: headers,
    });
  }

  public async put(
    url: string,
    options: RequestOptions = {},
  ): Promise<AxiosResponse> {
    const preparedURL = prepareURL(url, options);
    return this.request({
      method: "PUT",
      url: preparedURL,
      data: options.data,
    });
  }

  public async delete(
    url: string,
    options: RequestOptions = {},
  ): Promise<AxiosResponse> {
    const preparedURL = prepareURL(url, options);
    return this.request({ method: "DELETE", url: preparedURL });
  }

  // New methods for emitting cancellation events
  public emitCancelRequest(requestId: string): void {
    this.eventEmitter.emit("cancelRequest", requestId);
  }

  public emitCancelAllRequests(): void {
    this.eventEmitter.emit("cancelAllRequests");
  }

  private async request(config: AxiosRequestConfig): Promise<AxiosResponse> {
    const requestId = config.url!;
    const source = axios.CancelToken.source();
    this.cancelTokenSources.set(requestId, source);

    if (config.method?.toUpperCase() === "GET") {
      this.activeGetRequests.set(requestId, source);
    }

    try {
      const response = await this.axiosInstance({
        ...config,
        headers: {
          ...config.headers,
          "ngrok-skip-browser-warning": true,
        },
        cancelToken: source.token,
      });
      return response;
    } catch (error) {
      if (axios.isCancel(error)) {
        throw new RequestCancelledError();
      }

      throw this.formatError(error);
    } finally {
      this.cancelTokenSources.delete(requestId);
      if (config.method?.toUpperCase() === "GET") {
        this.activeGetRequests.delete(requestId);
      }
    }
  }

  private setupCancellationListeners(): void {
    this.eventEmitter.on("cancelRequest", (requestId: string) => {
      this.cancelRequest(requestId);
    });

    this.eventEmitter.on("cancelAllRequests", () => {
      this.cancelAllRequests();
    });
  }

  private setupInterceptors(): void {
    this.axiosInstance.interceptors.request.use((config) => {
      const accessToken = this.tokenGetter.getAccessToken();

      config.headers.set("Authorization", `Bearer ${accessToken}`);

      // Inject managed profile headers if in manage mode
      if (managedProfileProvider.state.isManageMode) {
        const managedHeaders =
          managedProfileProvider.getManagedProfileHeaders();

        if (managedHeaders) {
          Object.entries(managedHeaders).forEach(([key, value]) => {
            config.headers.set(key, value);
          });
        }
      }

      // Only set Content-Type if it's not already set and we're not sending FormData
      if (
        !config.headers.get("Content-Type") &&
        !(config.data instanceof FormData)
      ) {
        config.headers.set("Content-Type", "application/json");
      }

      return config;
    });

    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error) => {
        return Promise.reject(error);
      },
    );
  }

  private formatError(error: unknown): Error | object[] {
    const errorsData = (
      error as {
        response: { data: { data: { errors: object[] } } };
      }
    )?.response?.data?.data?.errors;

    if (Array.isArray(errorsData)) {
      // Join all messages from each error object
      return errorsData;
    } else if (typeof errorsData === "object") {
      return Object.entries(errorsData).map(([field, message]) => ({
        field,
        message,
      }));
    }

    const message =
      (error as { response: { data: { data: { message: string } } } })?.response
        ?.data?.data?.message ||
      (error as { response: { data: { data: { error: string[] } } } })?.response
        ?.data?.data?.error ||
      (error as { message: string })?.message ||
      "Unknown error";
    const err = new Error(`${message}`) as Error & { errorCode?: number };
    const errorCode = (
      error as { response?: { data?: { data?: { errorCode?: number } } } }
    )?.response?.data?.data?.errorCode;
    if (errorCode) err.errorCode = errorCode;
    return err;
  }

  private cancelDuplicateGetRequests(url: string): void {
    const existingSource = this.activeGetRequests.get(url);
    if (existingSource) {
      existingSource.cancel("Duplicate GET request cancelled");
      this.activeGetRequests.delete(url);
    }
  }
}

export function prepareURL(url: string, options: RequestOptions): string {
  let preparedURL = url;

  // Process path parameters
  if (options.pathParams) {
    preparedURL = Object.entries(options.pathParams).reduce(
      (acc, [key, value]) => {
        return acc.replace(`:${key}`, encodeURIComponent(String(value)));
      },
      preparedURL,
    );
  }

  // Append query parameters
  if (options.queryParams) {
    const params: Record<string, string> = {};
    Object.entries(options.queryParams).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        params[key] = String(value);
      }
    });

    const queryString = new URLSearchParams(params).toString();
    preparedURL += (preparedURL.includes("?") ? "&" : "?") + queryString;
  }

  return preparedURL;
}

const API_URL = import.meta.env.VITE_API_BASE_URL;

export default new ApiService(API_URL, { getAccessToken });
