import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AuthForm from "../components/AuthForm";
import {
  getSession,
  SESSION_COOKIE,
} from "../../lib/auth/session";

export default async function ChangePasswordPage() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await getSession(token);

  if (!session) {
    redirect("/login");
  }

  return <AuthForm mode="change-password" />;
}