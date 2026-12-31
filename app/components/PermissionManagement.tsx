"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, Check, RotateCcw, ChevronDown } from "lucide-react";

type Account = {
  id: string;
  email: string;
  name: string;
  role: "tech" | "master" | "staff";
  permissions?: string[];
  canSetPermissions: boolean;
};

type Props = {
  actorRole: "tech" | "master" | "staff";
  actorPermissions: string[];
};

const ROLE_LABELS: Record<string, string> = {
  tech: "超级管理员",
  master: "公会会长",
  staff: "公会管理员",
};

const MODULE_LABELS: Record<string, string> = {
  events: "活动管理",
  parties: "队伍管理",
  slots: "位置管理",
  equipment: "配装管理",
  accounts: "账号管理",
  permissions: "权限管理",
};

const SPECIAL_LABELS: Record<string, string> = {
  "events.manage_registration": "开放 / 关闭报名",
  "events.clear_players": "一键清空全部报名",
  "slots.clear_player": "释放已报名位置",
  "slots.move": "移动队伍位置",
};

const ACTIONS = ["view", "create", "update", "delete"];

const ACTION_LABELS: Record<string, string> = {
  view: "查看",
  create: "创建",
  update: "修改",
  delete: "删除",
};

export default function PermissionManagement({
  actorRole,
  actorPermissions,
}: Props) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [groups, setGroups] = useState<Record<string, string[]>>({});
  const [selectedId, setSelectedId] = useState("");
  const [draft, setDraft] = useState<string[]>([]);
  const [original, setOriginal] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selected = accounts.find((a) => a.id === selectedId);

  const allPermissions = Object.values(groups).flat();

  const dirty =
    JSON.stringify([...draft].sort()) !== JSON.stringify([...original].sort());

  const editable = Boolean(selected?.canSetPermissions);

  function canGrant(permission: string) {
    return actorRole === "tech" || actorPermissions.includes(permission);
  }

  const loadAccounts = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch("/api/admin/accounts?mode=permissions", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.status) {
        setAccounts([]);
        setGroups({});
        setSelectedId("");
        setError(result.message || "加载权限失败");
        return;
      }

      setAccounts(result.data);
      setGroups(result.permissionGroups || {});
    } catch {
      setAccounts([]);
      setGroups({});
      setSelectedId("");
      setError("加载权限失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  function selectAccount(id: string) {
    if (dirty && !window.confirm("权限尚未保存，确定切换账号？")) {
      return;
    }

    const account = accounts.find((a) => a.id === id);

    const permissions =
      account?.role === "tech" ? allPermissions : account?.permissions || [];

    setSelectedId(id);
    setDraft([...permissions]);
    setOriginal([...permissions]);
    setNotice("");
    setError("");
  }

  function togglePermission(permission: string) {
    if (!editable || !canGrant(permission) || saving) return;

    setDraft((old) =>
      old.includes(permission)
        ? old.filter((item) => item !== permission)
        : [...old, permission],
    );
  }

  async function savePermissions() {
    if (!selected || !editable || !dirty || saving) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/accounts", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: selected.id,
          action: "permissions",
          permissions: draft,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.status) {
        setError(result.message || "保存权限失败");
        return;
      }

      setOriginal([...draft]);

      setAccounts((old) =>
        old.map((account) =>
          account.id === selected.id
            ? { ...account, permissions: [...draft] }
            : account,
        ),
      );

      setNotice("权限已保存，目标账号需要重新登录");
    } catch {
      setError("保存权限失败，请重试");
    } finally {
      setSaving(false);
    }
  }

  const grantablePermissions = allPermissions.filter(canGrant);

  return (
    <section className="admin-panel admin-permission-panel">
      <header className="hero">
        <div>
          <h1>权限管理</h1>
          <p>设置每个账号可访问及执行的管理功能</p>
        </div>

        <ShieldCheck size={28} className="text-[#d7b773]" />
      </header>

      {error && (
        <div className="admin-error" role="alert">
          {error}
        </div>
      )}

      {notice && (
        <div className="admin-success" role="status">
          {notice}
        </div>
      )}

      {/* 选择账号 */}
      <div className="admin-card p-5 mb-5">
        <label className="text-sm text-[#8c9aa5]">选择账号</label>

        <select
          value={selectedId}
          disabled={loading || saving}
          onChange={(e) => selectAccount(e.target.value)}
        >
          <option value="">请选择账号</option>

          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name} — {account.email}
            </option>
          ))}
        </select>

        {selected && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="avatar">
              {selected.name.slice(0, 2).toUpperCase()}
            </div>

            <div className="flex-1">
              <strong>{selected.name}</strong>

              <div className="text-xs text-[#8c9aa5]">{selected.email}</div>
            </div>

            <span className={`admin-role ${selected.role}`}>
              {ROLE_LABELS[selected.role] || selected.role}
            </span>

            <span className="text-[#d7b773]">
              {draft.length} / {allPermissions.length} 项权限
            </span>
          </div>
        )}
      </div>

      {loading && <p>正在加载权限...</p>}

      {!selected && !loading && (
        <div className="admin-card p-10 text-center text-[#8c9aa5]">
          请选择需要查看或设置权限的账号
        </div>
      )}

      {selected && (
        <>
          {!editable && (
            <div className="admin-readonly mb-4">
              {selected.role === "tech"
                ? "超级管理员拥有系统全部权限，不可修改。"
                : "当前账号权限仅供查看。"}
            </div>
          )}

          {/* 模块权限 */}
          <div className="admin-card">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <h2 className="font-semibold">模块权限</h2>

              {editable && (
                <div className="flex gap-2">
                  <button
                    className="button"
                    disabled={saving}
                    onClick={() => setDraft(grantablePermissions)}
                  >
                    全选
                  </button>

                  <button
                    className="button"
                    disabled={saving}
                    onClick={() => setDraft([])}
                  >
                    取消全选
                  </button>
                </div>
              )}
            </div>

            {/* 电脑版权限列表 */}
            <div className="overflow-x-auto admin-desktop-only">
              <table className="admin-table permission-table">
                <thead>
                  <tr>
                    <th>功能模块</th>

                    {ACTIONS.map((action) => (
                      <th key={action}>{ACTION_LABELS[action] || action}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {Object.entries(groups).map(([module, permissions]) => (
                    <tr key={module}>
                      <td>
                        <strong>{MODULE_LABELS[module] || module}</strong>

                        <div className="text-xs text-[#8c9aa5]">{module}</div>
                      </td>

                      {ACTIONS.map((action) => {
                        const permission = `${module}.${action}`;

                        return (
                          <td key={action}>
                            {permissions.includes(permission) ? (
                              <input
                                type="checkbox"
                                aria-label={`${MODULE_LABELS[module] || module}：${ACTION_LABELS[action] || action}`}
                                checked={draft.includes(permission)}
                                disabled={
                                  !editable || !canGrant(permission) || saving
                                }
                                onChange={() => togglePermission(permission)}
                              />
                            ) : (
                              <span className="text-[#56616a]">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 手机版权限列表 */}
            <div className="admin-mobile-only admin-mobile-permission-list">
              {Object.entries(groups).map(([module, permissions]) => {
                const enabledCount = permissions.filter((permission) =>
                  draft.includes(permission),
                ).length;

                return (
                  <details
                    key={`${selectedId}-${module}`}
                    className="admin-permission-group"
                  >
                    <summary>
                      <ShieldCheck size={20} />

                      <div className="admin-permission-group-title">
                        <strong>{MODULE_LABELS[module] || module}</strong>

                        <small>{module}</small>
                      </div>

                      <span className="admin-permission-count">
                        {enabledCount}/{permissions.length}
                      </span>

                      <ChevronDown
                        size={18}
                        className="admin-permission-chevron"
                      />
                    </summary>

                    <div className="admin-permission-options">
                      {permissions.map((permission) => {
                        const action = permission.split(".")[1];

                        const disabled =
                          !editable || !canGrant(permission) || saving;

                        return (
                          <label
                            key={permission}
                            className={`admin-permission-option ${
                              disabled ? "readonly" : ""
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={draft.includes(permission)}
                              disabled={disabled}
                              onChange={() => togglePermission(permission)}
                            />

                            <span>
                              {SPECIAL_LABELS[permission] ||
                                ACTION_LABELS[action] ||
                                permission}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </details>
                );
              })}
            </div>
          </div>

          {/* 特殊权限 */}
          <div className="admin-card mt-5 p-5 admin-desktop-only">
            <h2 className="mb-4 font-semibold">特殊权限</h2>

            <div className="space-y-4">
              {allPermissions
                .filter(
                  (permission) => !ACTIONS.includes(permission.split(".")[1]),
                )
                .map((permission) => (
                  <label key={permission} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={draft.includes(permission)}
                      disabled={!editable || !canGrant(permission) || saving}
                      onChange={() => togglePermission(permission)}
                    />

                    <div>
                      <strong>
                        {SPECIAL_LABELS[permission] || permission}
                      </strong>

                      <div className="text-xs text-[#8c9aa5]">{permission}</div>
                    </div>
                  </label>
                ))}
            </div>
          </div>

          {/* 权限保存操作 */}
          {editable && (
            <div className="mt-5 flex flex-wrap items-center justify-end gap-3 admin-permission-savebar">
              {dirty && (
                <span className="mr-auto text-sm text-[#d7b773]">
                  ● 有未保存的权限修改
                </span>
              )}

              <button
                className="button"
                disabled={!dirty || saving}
                onClick={() => setDraft([...original])}
              >
                <RotateCcw size={16} />
                取消修改
              </button>

              <button
                className="button gold"
                disabled={!dirty || saving}
                onClick={savePermissions}
              >
                <Check size={17} />
                {saving ? "正在保存..." : "保存全部权限"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
