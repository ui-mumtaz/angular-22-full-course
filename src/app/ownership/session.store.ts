import { Injectable, signal } from '@angular/core';
import { User } from './models';

/**
 * Level 4: APPLICATION state. The header, the guards and every feature need the signed-in user,
 * and it lives as long as the session, so it is provided in root. Keep this layer small.
 */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly _user = signal<User | null>({ id: 'u1', name: 'Asha', roles: ['orders:approve'] });
  readonly user = this._user.asReadonly();

  /** demo only: switch between an approver and a read-only user */
  setUser(user: User | null) {
    this._user.set(user);
  }
}
