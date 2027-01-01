import type { ReactNode } from "react";

import WorkspaceProvider from "@/app/components/workspace/WorkspaceProvider";
import WorkspaceShell from "@/app/components/workspace/WorkspaceShell";

export default function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <WorkspaceProvider>
      <WorkspaceShell>
        {children}
      </WorkspaceShell>
    </WorkspaceProvider>
  );
}