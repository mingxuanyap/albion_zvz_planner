"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Search, Pencil, KeyRound, Trash2, Lock, X } from "lucide-react";

type Account = {
  id: string;
  email: string;
  name: string;
  role: "tech" | "master" | "staff";
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  canEdit: boolean;
  canDelete: boolean;
};

type Props = {
  actorRole: "tech" | "master" | "staff";
};

type EditorMode = "create" | "edit" | "reset";

export default function AccountManagement({ actorRole }: Props) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [canCreate, setCanCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [mode, setMode] = useState<EditorMode | null>(null);
  const [selected, setSelected] = useState<Account | null>(null);

  const loadAccounts = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch("/api/admin/accounts", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.status) {
        setAccounts([]);
        setCanCreate(false);
        setError(result.message || "无法加载账号列表");
        return;
      }

      setAccounts(result.data);
      setCanCreate(result.canCreate);
    } catch {
      setAccounts([]);
      setCanCreate(false);
      setError("无法连接服务器");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  function openEditor(editorMode: EditorMode, account: Account | null = null) {
    setError("");
    setNotice("");
    setSelected(account);
    setMode(editorMode);
  }

  async function saveAccount(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setNotice("");

    const form = new FormData(e.currentTarget);

    const profile = {
      email: String(form.get("email") ?? ""),
      name: String(form.get("name") ?? ""),
      role: String(form.get("role") ?? "staff"),
    };

    let method = "POST";
    let body: Record<string, unknown>;

    if (mode === "create") {
      body = {
        ...profile,
        password: form.get("password"),
      };
    } else if (mode === "edit" && selected) {
      method = "PATCH";

      body = {
        id: selected.id,
        action: "profile",
        ...profile,
        isActive: form.get("isActive") === "true",
      };
    } else if (mode === "reset" && selected) {
      method = "PATCH";

      body = {
        id: selected.id,
        action: "reset_password",
        password: form.get("password"),
      };
    } else {
      setSaving(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/accounts", {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok || !result.status) {
        setError(result.message);
        return;
      }

      setNotice(result.message);
      setMode(null);
      setSelected(null);

      await loadAccounts();
    } catch {
      setError("操作失败，请重试");
    } finally {
      setSaving(false);
    }
  }

  async function deleteAccount(account: Account) {
    if (saving || !account.canDelete) return;

    if (!window.confirm(`确定删除账号 ${account.email}？`)) {
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/accounts", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: account.id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.status) {
        setError(result.message);
        return;
      }

      setNotice(result.message);
      await loadAccounts();
    } catch {
      setError("删除失败，请重试");
    } finally {
      setSaving(false);
    }
  }

  const filteredAccounts = accounts.filter((account) =>
    `${account.name} ${account.email} ${account.role}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  const inputClass =
    "rounded-md border border-[#30373e] bg-[#11161b] px-3 py-2.5";

  return (
    <section className="admin-panel admin-account-panel">
      <header className="hero">
        <div>
          <h1>账号管理</h1>
          <p>创建及管理公会后台账号</p>
        </div>

        {canCreate && (
          <button className="button gold" onClick={() => openEditor("create")}>
            <Plus size={17} />
            创建账号
          </button>
        )}
      </header>

      <div className="stats">
        <div>
          <span>全部账号</span>
          <strong>{accounts.length}</strong>
        </div>

        <div>
          <span>已启用</span>
          <strong>{accounts.filter((a) => a.isActive).length}</strong>
        </div>

        <div>
          <span>已停用</span>
          <strong>{accounts.filter((a) => !a.isActive).length}</strong>
        </div>

        <div>
          <span>公会管理员</span>
          <strong>{accounts.filter((a) => a.role === "staff").length}</strong>
        </div>
      </div>

      {error && (
        <div role="alert" className="admin-error">
          {error}
        </div>
      )}

      {notice && (
        <div role="status" className="admin-success">
          {notice}
        </div>
      )}

      <div className="admin-card">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 admin-account-toolbar">
          <div className="flex items-center gap-2 admin-account-search">
            <Search size={17} />

            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索账号 / 电子邮箱"
              className={inputClass}
            />
          </div>

          <span className="text-[#8c9aa5]">
            {filteredAccounts.length} 个账号
          </span>
        </div>

        {/* 电脑版账号列表 */}
        <div className="overflow-x-auto admin-desktop-only">
          <table className="admin-table">
            <thead>
              <tr>
                <th>账号</th>
                <th>角色</th>
                <th>状态</th>
                <th>最后登录</th>
                <th>操作</th>
              </tr>
            </thead>

            <tbody>
              {filteredAccounts.map((account) => (
                <tr key={account.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="avatar">
                        {account.name.slice(0, 2).toUpperCase()}
                      </div>

                      <div>
                        <strong>{account.name}</strong>

                        <div className="text-xs text-[#8c9aa5]">
                          {account.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className={`admin-role ${account.role}`}>
                      {account.role === "tech"
                        ? "超级管理员"
                        : account.role === "master"
                          ? "公会会长"
                          : "公会管理员"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={
                        account.isActive
                          ? "admin-status active"
                          : "admin-status inactive"
                      }
                    >
                      {account.isActive ? "已启用" : "已停用"}
                    </span>
                  </td>

                  <td className="text-[#8c9aa5]">
                    {account.lastLoginAt
                      ? new Date(account.lastLoginAt).toLocaleString("zh-MY")
                      : "未登录"}
                  </td>

                  <td>
                    <div className="flex items-center gap-2">
                      {account.canEdit && (
                        <>
                          <button
                            className="icon-button"
                            title="修改账号"
                            aria-label="修改账号"
                            disabled={saving}
                            onClick={() => openEditor("edit", account)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="icon-button"
                            title="重置密码"
                            aria-label="重置密码"
                            disabled={saving}
                            onClick={() => openEditor("reset", account)}
                          >
                            <KeyRound size={16} />
                          </button>
                        </>
                      )}

                      {account.canDelete && (
                        <button
                          className="icon-button danger-button"
                          title="删除账号"
                          aria-label="删除账号"
                          disabled={saving}
                          onClick={() => deleteAccount(account)}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}

                      {!account.canEdit && !account.canDelete && (
                        <Lock size={16} className="text-[#8c9aa5]" />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {loading && <div className="p-8 text-center">正在加载账号...</div>}

          {!loading && filteredAccounts.length === 0 && (
            <div className="p-8 text-center text-[#8c9aa5]">没有找到账号</div>
          )}
        </div>

        {/* 手机版账号列表 */}
        <div className="admin-mobile-only admin-mobile-account-list">
          {loading ? (
            <div className="admin-mobile-empty">正在加载账号...</div>
          ) : filteredAccounts.length === 0 ? (
            <div className="admin-mobile-empty">没有找到账号</div>
          ) : (
            filteredAccounts.map((account) => (
              <article key={account.id} className="admin-mobile-account-card">
                {/* 账号资料 */}
                <div className="admin-mobile-account-header">
                  <div className="avatar">
                    {account.name.slice(0, 2).toUpperCase()}
                  </div>

                  <div className="admin-mobile-account-info">
                    <strong>{account.name}</strong>
                    <small>{account.email}</small>
                  </div>

                  <span
                    className={`admin-status ${
                      account.isActive ? "active" : "inactive"
                    }`}
                  >
                    {account.isActive ? "已启用" : "已停用"}
                  </span>
                </div>

                {/* 账号角色 */}
                <div className="admin-mobile-account-meta">
                  <span className={`admin-role ${account.role}`}>
                    {account.role === "tech"
                      ? "超级管理员"
                      : account.role === "master"
                        ? "公会会长"
                        : "公会管理员"}
                  </span>

                  {account.mustChangePassword && (
                    <span className="admin-mobile-password-status">
                      待修改密码
                    </span>
                  )}
                </div>

                {/* 最后登录时间 */}
                <div className="admin-mobile-last-login">
                  <span>最后登录</span>

                  <strong>
                    {account.lastLoginAt
                      ? new Date(account.lastLoginAt).toLocaleString("zh-MY")
                      : "未登录"}
                  </strong>
                </div>

                {/* 账号操作 */}
                <div className="admin-mobile-account-actions">
                  {account.canEdit && (
                    <>
                      <button
                        type="button"
                        className="button"
                        disabled={saving}
                        onClick={() => openEditor("edit", account)}
                      >
                        <Pencil size={15} />
                        编辑
                      </button>

                      <button
                        type="button"
                        className="button"
                        disabled={saving}
                        onClick={() => openEditor("reset", account)}
                      >
                        <KeyRound size={15} />
                        重置密码
                      </button>
                    </>
                  )}

                  {account.canDelete && (
                    <button
                      type="button"
                      className="button danger-button"
                      disabled={saving}
                      onClick={() => deleteAccount(account)}
                    >
                      <Trash2 size={15} />
                      删除
                    </button>
                  )}

                  {!account.canEdit && !account.canDelete && (
                    <div className="admin-mobile-readonly">
                      <Lock size={15} />

                      {account.role === "tech"
                        ? "受保护的超级管理员账号"
                        : "当前账号仅供查看"}
                    </div>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {/* 账号管理弹窗 */}
      {mode && (
        <div className="admin-modal-overlay">
          <section
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-label="账号管理"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {mode === "create"
                  ? "创建账号"
                  : mode === "edit"
                    ? "修改账号"
                    : "重置密码"}
              </h2>

              <button
                className="icon-button"
                aria-label="关闭"
                disabled={saving}
                onClick={() => setMode(null)}
              >
                <X size={18} />
              </button>
            </div>

            {error && (
              <div className="admin-error mt-4" role="alert">
                {error}
              </div>
            )}

            <form
              key={`${mode}-${selected?.id ?? "new"}`}
              onSubmit={saveAccount}
              className="mt-6 space-y-4"
            >
              {mode !== "reset" && (
                <>
                  <label>
                    账号名称
                    <input
                      name="name"
                      defaultValue={selected?.name || ""}
                      placeholder="请输入账号名称"
                      required
                    />
                  </label>

                  <label>
                    电子邮箱
                    <input
                      type="email"
                      name="email"
                      defaultValue={selected?.email || ""}
                      placeholder="请输入电子邮箱"
                      required
                    />
                  </label>

                  <label>
                    账号角色
                    <select
                      name="role"
                      defaultValue={selected?.role || "staff"}
                    >
                      <option value="staff">公会管理员</option>

                      {actorRole === "tech" && (
                        <option value="master">公会会长</option>
                      )}
                    </select>
                  </label>
                </>
              )}

              {mode !== "edit" && (
                <label>
                  {mode === "reset" ? "新密码" : "临时密码"}

                  <input
                    type="password"
                    name="password"
                    minLength={15}
                    maxLength={256}
                    autoComplete="new-password"
                    placeholder="至少 15 个字符"
                    required
                  />
                </label>
              )}

              {mode === "edit" && (
                <label>
                  账号状态
                  <select
                    name="isActive"
                    defaultValue={String(selected?.isActive ?? true)}
                  >
                    <option value="true">已启用</option>
                    <option value="false">已停用</option>
                  </select>
                </label>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  className="button"
                  disabled={saving}
                  onClick={() => setMode(null)}
                >
                  取消
                </button>

                <button type="submit" className="button gold" disabled={saving}>
                  {saving ? "正在保存..." : "保存"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
