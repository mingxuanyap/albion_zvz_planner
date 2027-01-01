"use client";

import {
  Dices,
  Users,
  ShieldCheck,
  Shield,
  Swords,
  Layers,
  X,
  LogOut,
  Menu,
  LogIn,
  ChevronRight,
  KeyRound,
  ChevronDown,
  BookOpen,
} from "lucide-react";

import Link from "next/link";
import type { ReactNode } from "react";
import { useWorkspace } from "./WorkspaceProvider";

export default function WorkspaceShell({ children }: { children: ReactNode }) {
  const {
    authLoading,
    authUser,
    can,
    desktopAccountOpen,
    desktopAccountRef,
    handleLogout,
    mainRef,
    mobileDetailOpen,
    mobileMenuOpen,
    mobileMoreRef,
    screen,
    setDesktopAccountOpen,
    setMobileDetailOpen,
    setMobileMenuOpen,
    setScreen,
  } = useWorkspace();

  return (
    <div
      className={[
        "shell",
        mobileMenuOpen || mobileDetailOpen ? "mobile-overlay-open" : "",
      ].join(" ")}
    >
      <header className="mobile-app-header">
        <div className="mobile-app-brand">
          <div className="mobile-brand-icon">
            <Shield size={22} />
          </div>

          <div>
            <strong>WESTERN PARADISE</strong>

            <small>
              {
                {
                  room: "ZvZ 作战室",
                  library: "装备库",
                  knowledge: "ZvZ 知识库",
                  wheel: "随机轮盘",
                  accounts: "账号管理",
                  permissions: "权限管理",
                }[screen]
              }
            </small>
          </div>
        </div>

        <button
          type="button"
          className="mobile-account-button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="打开菜单"
        >
          <div className="mobile-account-avatar">
            {authUser ? authUser.name.slice(0, 2).toUpperCase() : "WP"}
          </div>
        </button>
      </header>

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Shield size={24} />
          </div>
          <div>
            <strong>WESTERN</strong>
            <span>PARADISE</span>
          </div>
        </div>
        <div className="sidebar-menu">
          <div className="nav-caption">公会工作台</div>
          <button
            className={screen === "room" ? "nav active" : "nav"}
            onClick={() => setScreen("room")}
          >
            <Swords />
            ZvZ 作战室
          </button>
          <button
            className={screen === "library" ? "nav active" : "nav"}
            onClick={() => setScreen("library")}
          >
            <Layers />
            装备库
          </button>
          <button
            type="button"
            className={screen === "knowledge" ? "nav active" : "nav"}
            onClick={() => setScreen("knowledge")}
          >
            <BookOpen size={19} />
            ZvZ 知识库
          </button>
          <button
            className={screen === "wheel" ? "nav active" : "nav"}
            onClick={() => setScreen("wheel")}
          >
            <Dices size={19} />
            随机轮盘
          </button>
          {(can("accounts.view") || can("permissions.view")) && (
            <div className="nav-caption mt-6">系统管理</div>
          )}

          {can("accounts.view") && (
            <button
              className={screen === "accounts" ? "nav active" : "nav"}
              onClick={() => setScreen("accounts")}
            >
              <Users size={19} />
              账号管理
            </button>
          )}

          {can("permissions.view") && (
            <button
              className={screen === "permissions" ? "nav active" : "nav"}
              onClick={() => setScreen("permissions")}
            >
              <ShieldCheck size={19} />
              权限管理
            </button>
          )}
        </div>
      </aside>
      {mobileMenuOpen && (
        <dialog
          ref={mobileMoreRef}
          className="mobile-more-dialog"
          aria-labelledby="mobile-more-title"
          onCancel={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileMenuOpen(false);
            }
          }}
        >
          <div className="mobile-more-content">
            <div className="mobile-more-handle" />

            <div className="mobile-more-heading">
              <h2 id="mobile-more-title">更多</h2>

              <button
                type="button"
                className="mobile-more-close"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="关闭菜单"
              >
                <X size={22} />
              </button>
            </div>

            {authLoading ? (
              <div className="mobile-more-loading">正在检查登录状态...</div>
            ) : (
              <>
                {/* Account Profile */}

                <div className="mobile-more-profile">
                  <div className="mobile-more-avatar">
                    {authUser ? authUser.name.slice(0, 2).toUpperCase() : "WP"}
                  </div>

                  <div className="mobile-more-profile-info">
                    <div className="mobile-more-name-row">
                      <strong>{authUser?.name || "Western Paradise"}</strong>

                      {authUser && (
                        <span className="mobile-more-role">
                          {authUser.role === "tech"
                            ? "开发者"
                            : authUser.role === "master"
                              ? "会长"
                              : "管理人员"}
                        </span>
                      )}
                    </div>

                    {authUser ? (
                      <small>{authUser.email}</small>
                    ) : (
                      <small>访客模式 · Guest Mode</small>
                    )}
                  </div>
                </div>

                <div className="mobile-more-group">
                  <div className="mobile-more-label">公会工具</div>

                  <button
                    type="button"
                    className={`mobile-more-item ${
                      screen === "knowledge" ? "active" : ""
                    }`}
                    onClick={() => {
                      setScreen("knowledge");
                      setMobileDetailOpen(false);
                      setMobileMenuOpen(false);
                    }}
                  >
                    <BookOpen size={20} />
                    <span>ZvZ 知识库</span>
                    <ChevronRight size={16} />
                  </button>

                  <button
                    type="button"
                    className={`mobile-more-item ${
                      screen === "wheel" ? "active" : ""
                    }`}
                    onClick={() => {
                      setScreen("wheel");
                      setMobileDetailOpen(false);
                      setMobileMenuOpen(false);
                    }}
                  >
                    <Dices size={20} />
                    <span>随机轮盘</span>
                    <ChevronRight size={16} />
                  </button>
                </div>

                {authUser ? (
                  <>
                    {/* Management Menu */}
                    {(can("accounts.view") || can("permissions.view")) && (
                      <div className="mobile-more-group">
                        <div className="mobile-more-label">管理功能</div>

                        {can("accounts.view") && (
                          <button
                            type="button"
                            className={`mobile-more-item ${
                              screen === "accounts" ? "active" : ""
                            }`}
                            onClick={() => {
                              setScreen("accounts");
                              setMobileDetailOpen(false);
                              setMobileMenuOpen(false);
                            }}
                          >
                            <Users size={20} />
                            <span>账号管理</span>
                            <ChevronRight size={16} />
                          </button>
                        )}

                        {can("permissions.view") && (
                          <button
                            type="button"
                            className={`mobile-more-item ${
                              screen === "permissions" ? "active" : ""
                            }`}
                            onClick={() => {
                              setScreen("permissions");
                              setMobileDetailOpen(false);
                              setMobileMenuOpen(false);
                            }}
                          >
                            <ShieldCheck size={20} />
                            <span>权限管理</span>
                            <ChevronRight size={16} />
                          </button>
                        )}
                      </div>
                    )}

                    {authUser.mustChangePassword && (
                      <Link
                        href="/change-password"
                        className="mobile-more-item"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <KeyRound size={20} />
                        <span>修改初始密码</span>
                        <ChevronRight size={16} />
                      </Link>
                    )}

                    <button
                      type="button"
                      className="mobile-more-logout"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        void handleLogout();
                      }}
                    >
                      <LogOut size={18} />
                      退出登录
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="mobile-more-login"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <LogIn size={18} />
                      登录管理账号
                    </Link>

                    <p className="mobile-more-hint">公会成员无需登录即可报名</p>
                  </>
                )}
              </>
            )}
          </div>
        </dialog>
      )}
      <main ref={mainRef} className="main">
        <div className="topline">
          <span>
            公会管理 <b>/</b>{" "}
            {
              {
                room: "ZvZ 作战室",
                library: "装备库",
                knowledge: "ZvZ 知识库",
                wheel: "随机轮盘",
                accounts: "账号管理",
                permissions: "权限管理",
              }[screen]
            }
          </span>
          <div className="desktop-account" ref={desktopAccountRef}>
            <button
              type="button"
              className={`desktop-account-trigger ${
                desktopAccountOpen ? "active" : ""
              }`}
              disabled={authLoading}
              aria-expanded={desktopAccountOpen}
              onClick={() => {
                setDesktopAccountOpen((old) => !old);
              }}
            >
              <div className="desktop-account-avatar">
                {authUser ? authUser.name.slice(0, 2).toUpperCase() : "WP"}
              </div>

              <div className="desktop-account-info">
                <strong>
                  {authLoading ? "Loading..." : authUser?.name || "Guest"}
                </strong>

                <small>
                  {!authUser
                    ? "Guest Mode"
                    : authUser.role === "tech"
                      ? "Super Admin"
                      : authUser.role === "master"
                        ? "Guild Master"
                        : "Staff"}
                </small>
              </div>

              <ChevronDown
                size={16}
                className={`desktop-account-chevron ${
                  desktopAccountOpen ? "open" : ""
                }`}
              />
            </button>

            {desktopAccountOpen && (
              <div className="desktop-account-dropdown">
                <div className="desktop-account-actions">
                  {authUser ? (
                    <>
                      {authUser.mustChangePassword && (
                        <Link
                          href="/change-password"
                          className="desktop-account-action"
                          onClick={() => setDesktopAccountOpen(false)}
                        >
                          <KeyRound size={17} />
                          修改初始密码
                        </Link>
                      )}

                      <button
                        type="button"
                        className="desktop-account-action logout"
                        onClick={() => {
                          setDesktopAccountOpen(false);
                          void handleLogout();
                        }}
                      >
                        <LogOut size={17} />
                        退出登录
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      className="desktop-account-action login"
                      onClick={() => setDesktopAccountOpen(false)}
                    >
                      <LogIn size={17} />
                      登录管理账号
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {children}
      </main>

      <nav className="mobile-bottom-nav" aria-label="手机导航">
        <button
          type="button"
          className={
            screen === "room" ? "mobile-app-tab active" : "mobile-app-tab"
          }
          onClick={() => {
            setScreen("room");
            setMobileMenuOpen(false);
            setMobileDetailOpen(false);
          }}
          aria-current={screen === "room" ? "page" : undefined}
        >
          <Swords size={23} />
          <span>作战室</span>
        </button>

        <button
          type="button"
          className={
            screen === "library" ? "mobile-app-tab active" : "mobile-app-tab"
          }
          onClick={() => {
            setScreen("library");
            setMobileMenuOpen(false);
            setMobileDetailOpen(false);
          }}
          aria-current={screen === "library" ? "page" : undefined}
        >
          <Layers size={23} />
          <span>装备库</span>
        </button>

        <button
          type="button"
          className={
            mobileMenuOpen ||
            screen === "accounts" ||
            screen === "permissions" ||
            screen === "wheel" ||
            screen === "knowledge"
              ? "mobile-app-tab active"
              : "mobile-app-tab"
          }
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen(true)}
        >
          <Menu size={23} />
          <span>更多</span>
        </button>
      </nav>
    </div>
  );
}
