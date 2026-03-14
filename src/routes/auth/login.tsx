import { createFileRoute } from "@tanstack/react-router";
import LoginPage from "../../pages/app/auth/login/LoginPage";

export const Route = createFileRoute("/auth/login")({
  component: LoginPage,
});
