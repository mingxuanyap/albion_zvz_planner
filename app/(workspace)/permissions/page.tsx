"use client";

import PermissionManagement from "@/app/components/PermissionManagement";
import { useWorkspace } from "@/app/components/workspace/WorkspaceProvider";

export default function PermissionsPage() {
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

  if (!authUser || !can("permissions.view")) {
    return <div className="admin-readonly">没有访问权限</div>;
  }

  return (
    <PermissionManagement
      actorRole={authUser.role}
      actorPermissions={authUser.permissions}
    />
  );
}
