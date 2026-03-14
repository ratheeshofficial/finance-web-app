import authRepository from "../../repositories/auth/auth.repository";
import type { LoginPayload } from "../../types/auth/auth";
import { BaseStore } from "../base.store";

interface IAuthState {
  phoneNumber: string | number;
  isLoggedIn: boolean;
}

const initialState: IAuthState = {
  phoneNumber: "",
  isLoggedIn: false,
};

class AuthStoreProvider extends BaseStore<IAuthState> {
  constructor() {
    super(initialState);
  }
  async login(payload: LoginPayload) {
    this.set({
      isLoggedIn: true,
    });
    try {
      const response = await authRepository.login(payload);
      return response;
    } catch (error) {
      throw error;
    } finally {
      this.set({
        isLoggedIn: false,
      });
    }
  }
}

const authStoreProvider = new AuthStoreProvider();
export default authStoreProvider;
