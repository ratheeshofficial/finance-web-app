import apiService from "../../services/api.service";
import { Endpoints } from "../../constant/Endpoints";
import type { LoginPayload } from "../../types/auth/auth";

class AuthRepository {
  async login(payload: LoginPayload) {
    const response = await apiService.post(Endpoints.AUTH.LOGIN, {
      data: payload,
    });
    return response;
  }
}

const authRepository = new AuthRepository();

export default authRepository;
