"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowLeft, LoaderCircle } from "lucide-react";

type Props = {
  mode: "login" | "change-password";
};

export default function AuthForm({ mode }: Props) {
  const router = useRouter();

  const isLogin = mode === "login";

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setError("");

    const form = new FormData(e.currentTarget);

    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    const newPassword = String(form.get("newPassword") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");

    if (!isLogin && newPassword !== confirmPassword) {
      setError("两次输入的新密码不一致");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        isLogin ? "/api/auth/login" : "/api/auth/change-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            isLogin
              ? { email, password }
              : {
                  currentPassword: password,
                  newPassword,
                },
          ),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.status) {
        setError(result.message || "操作失败，请重试");
        return;
      }

      if (isLogin) {
        router.replace(
          result.data.mustChangePassword ? "/change-password" : "/",
        );
      } else {
        router.replace("/login");
      }

      router.refresh();
    } catch {
      setError("无法连接服务器，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-md border border-[#343d45] bg-[#11161b] px-3 py-3 text-sm text-[#e9edf0] outline-none focus:border-[#d7b773]";

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-[#111417] px-5 py-10"
      style={
        isLogin
          ? {
              backgroundImage: `
            radial-gradient(
              ellipse at center,
              rgba(17, 20, 23, 0.85) 0%,
              rgba(17, 20, 23, 0.60) 45%,
              rgba(17, 20, 23, 0.25) 100%
            ),
            url('/images/login-background-wide.webp')
          `,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }
          : undefined
      }
    >
      <div className="w-full max-w-[420px]">
        <div className="mb-8 flex justify-center">
          <h1 className="wp-login-brand whitespace-nowrap text-xl font-semibold sm:text-3xl">
            <span className="text-[#e9edf0]">WESTERN</span>{" "}
            <span className="text-[#d7b773]">PARADISE</span>
          </h1>
        </div>

        <section className="rounded-xl border border-[#30373e] bg-[#191d21] p-8 shadow-2xl">
          <h2 className={`text-2xl font-semibold ${isLogin ? "mb-7" : "mb-2"}`}>
            {isLogin ? "管理账号登录" : "修改密码"}
          </h2>

          {!isLogin && (
            <p className="mb-7 text-sm text-[#8c9aa5]">
              请设置新密码后重新登录。
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {isLogin && (
              <label className="block space-y-2">
                <span>电子邮箱</span>

                <input
                  className={inputClass}
                  type="email"
                  name="email"
                  placeholder="请输入电子邮箱"
                  autoComplete="username"
                  required
                />
              </label>
            )}

            <label className="block space-y-2">
              <span>{isLogin ? "密码" : "当前密码"}</span>

              <div className="relative">
                <input
                  className={`${inputClass} pr-12`}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={isLogin ? "请输入密码" : "请输入当前密码"}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  aria-label={showPassword ? "隐藏密码" : "显示密码"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c9aa5]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            {!isLogin && (
              <>
                <label className="block space-y-2">
                  <span>新密码</span>

                  <input
                    className={inputClass}
                    type={showPassword ? "text" : "password"}
                    name="newPassword"
                    autoComplete="new-password"
                    placeholder="请输入新密码（至少 15 个字符）"
                    minLength={15}
                    maxLength={256}
                    required
                  />
                </label>

                <label className="block space-y-2">
                  <span>确认新密码</span>

                  <input
                    className={inputClass}
                    type={showPassword ? "text" : "password"}
                    name="confirmPassword"
                    autoComplete="new-password"
                    placeholder="请再次输入新密码"
                    required
                  />
                </label>
              </>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-md border border-red-900 bg-red-950/40 p-3 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#d7b773] px-4 py-3 font-semibold text-[#221c12] hover:bg-[#e6c785] disabled:opacity-50"
            >
              {loading && <LoaderCircle size={18} className="animate-spin" />}

              {loading
                ? isLogin
                  ? "正在登录..."
                  : "正在修改密码..."
                : isLogin
                  ? "登录"
                  : "确认修改密码"}
            </button>
          </form>

          <div className="mt-6 border-t border-[#30373e] pt-5">
            <Link
              href="/"
              className="flex items-center justify-center gap-2 text-sm text-[#8c9aa5] hover:text-[#d7b773]"
            >
              <ArrowLeft size={16} />
              返回 ZvZ 作战室
            </Link>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-[#8c9aa5]">
          公会成员无需登录即可查看活动和报名
        </p>
      </div>
    </main>
  );
}
