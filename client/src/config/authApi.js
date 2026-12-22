import api from "./axios";
import { forgetSession } from "./session";

export const login = (payload) =>
  api.post("/api/auth/login", payload, { skipAuthRedirect: true });
export const signup = (payload) =>
  api.post("/api/auth/signup", payload, { skipAuthRedirect: true });
// Express refuses a body of null, so these two send an empty object.
export const logout = () => {
  forgetSession();
  return api.post("/api/auth/logout", {}, { skipAuthRedirect: true });
};
export const refresh = () =>
  api.post("/api/auth/refresh", {}, { skipAuthRedirect: true });
export const getMe = () => api.get("/api/auth/me", { skipAuthRedirect: true });
export const changePassword = (payload) =>
  api.post("/api/auth/change-password", payload, { skipAuthRedirect: true });
