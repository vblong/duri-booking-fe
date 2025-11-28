import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly accessTokenStorageKey = 'token';
  private readonly refreshTokenStorageKey = 'refreshToken';
  private readonly userStorageKey = 'user';

  setUser(user: string) {
    localStorage.setItem(this.userStorageKey, user);
  }

  getUser() {
    const savedUser: string | null = localStorage.getItem(this.userStorageKey);
    if (savedUser) return JSON.parse(savedUser);
    return savedUser;
  }

  getAccessToken(): string | null {
    return localStorage.getItem(this.accessTokenStorageKey);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshTokenStorageKey);
  }

  setTokens(accessToken: string, refreshToken: string) {
    localStorage.setItem(this.accessTokenStorageKey, accessToken);
    localStorage.setItem(this.refreshTokenStorageKey, refreshToken);
  }

  clear() {
    localStorage.removeItem(this.accessTokenStorageKey);
    localStorage.removeItem(this.refreshTokenStorageKey);
    localStorage.removeItem(this.userStorageKey);
  }
}
