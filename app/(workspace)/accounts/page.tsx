"use client";

import AccountManagement from "@/app/components/AccountManagement";
import { useWorkspace } from "@/app/components/workspace/WorkspaceProvider";

export default function AccountsPage() {
  const { authUser, authLoading, can } = useWorkspace();

  if (authLoading) {
    return (
      <div className="room-loading" role="status">
        <div className="room-loading-spinner" aria-hidden="true" />

        <h2>正在检查登录状态</h2>
        <p>请稍候...</p>
      </div>
    );
  }

  if (!authUser || !can("accounts.view")) {
    return (
      <div className="admin-readonly">
        没有访问权限
      </div>
    );
  }

  return <AccountManagement actorRole={authUser.role} />;
}