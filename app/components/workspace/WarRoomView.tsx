"use client";

import {
  LayoutGrid,
  List,
  CalendarDays,
  MapPin,
  Plus,
  Check,
  Copy,
  X,
  Package,
  LogOut,
  Settings2,
  ArrowLeft,
  Trash2,
  GripVertical,
  ChevronDown,
  UserCheck,
  Save,
} from "lucide-react";

import {
  categoryLabels,
  roles,
  weaponFamilies,
  armorMaterials,
  type Category,
  type Role,
} from "@/lib/data";

import { useWorkspace, MAX_PARTY_SIZE } from "./WorkspaceProvider";

import GearIcon from "./GearIcon";

export default function WarRoomView() {
  const {
    addParty,
    addSlot,
    can,
    canReorderSlots,
    cancelBuild,
    claim,
    clearAllPlayers,
    clearEquipment,
    copyParty,
    deleteParty,
    deleteSlot,
    draftGear,
    dragTarget,
    draggingSlotId,
    editor,
    eventEdit,
    filled,
    finishSlotDrag,
    gearEnchant,
    gearFamily,
    gearLimit,
    gearMaterial,
    gearQuery,
    gearTier,
    hasUnsavedGear,
    isArmorEditor,
    loadRoom,
    mobileDetailOpen,
    moveSlot,
    name,
    notice,
    openEditor,
    party,
    pickerItems,
    progress,
    ready,
    releaseSlot,
    roleFilter,
    room,
    saveBuild,
    saveEvent,
    saving,
    selectEquipment,
    selectSlot,
    sendCommand,
    setDragTarget,
    setDraggingSlotId,
    setEditor,
    setEventEdit,
    setGearEnchant,
    setGearFamily,
    setGearLimit,
    setGearMaterial,
    setGearQuery,
    setGearTier,
    setMobileDetailOpen,
    setName,
    setPartyId,
    setRoleFilter,
    setSlotId,
    setView,
    slot,
    total,
    view,
  } = useWorkspace();

  return !ready ? (
    <div className="room-loading" role="status">
      <div className="room-loading-spinner" aria-hidden="true" />

      <h2>正在读取作战室数据</h2>

      <p>请稍候...</p>
    </div>
  ) : !room.id ? (
    <div className="empty-detail">
      <Package size={28} />

      <h2>无法读取作战室</h2>

      <p>{notice || "请检查数据库连接"}</p>

      <button className="button" onClick={() => void loadRoom()}>
        重新连接
      </button>
    </div>
  ) : (
    <>
      <header className="hero">
        <div>
          <p className="eyebrow">
            <CalendarDays size={14} /> {room.date.replace("T", " ")}
          </p>
          <h1>{room.title}</h1>
          <div className="my-2">
            <span
              className={`inline-flex items-center gap-2 rounded-md px-3 py-1 text-xs font-medium ${
                room.registrationOpen
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-red-500/10 text-red-400"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />

              {room.registrationOpen ? "报名开放中" : "报名已关闭"}
            </span>
          </div>
          <p>
            <MapPin size={15} /> {room.location} <span>·</span> Western Paradise
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {can("events.clear_players") && (
            <button
              className="button danger-button"
              onClick={clearAllPlayers}
              disabled={saving}
            >
              <Trash2 size={16} />
              清空报名
            </button>
          )}

          {can("events.manage_registration") && (
            <button
              className="button"
              disabled={saving}
              onClick={() =>
                void sendCommand(
                  {
                    action: "event.registration",
                    registrationOpen: !room.registrationOpen,
                  },
                  room.registrationOpen ? "报名已关闭" : "报名已开放",
                )
              }
            >
              {room.registrationOpen ? "关闭报名" : "开放报名"}
            </button>
          )}

          {can("events.update") && (
            <button
              className="button"
              disabled={saving}
              onClick={() => setEventEdit(!eventEdit)}
            >
              <Settings2 size={16} />
              活动设置
            </button>
          )}
        </div>
      </header>
      {eventEdit && can("events.update") && (
        <form className="event-form" onSubmit={saveEvent}>
          <label>
            活动名称
            <input name="title" defaultValue={room.title} required />
          </label>

          <label>
            时间
            <input
              name="date"
              type="datetime-local"
              defaultValue={room.date}
              required
            />
          </label>

          <label>
            集合地点
            <input name="location" defaultValue={room.location} required />
          </label>

          <div className="event-form-actions">
            <button
              className="button"
              type="button"
              onClick={() => setEventEdit(false)}
              disabled={saving}
            >
              取消
            </button>

            <button className="button gold" type="submit" disabled={saving}>
              {saving ? "保存中..." : "保存设置"}
            </button>
          </div>
        </form>
      )}
      <div className="stats">
        <div>
          <span>已报名人数</span>
          <strong>
            {filled}
            <small> / {total}</small>
          </strong>
        </div>
        <div>
          <span>分队数量</span>
          <strong>{room.parties.length.toString().padStart(2, "0")}</strong>
        </div>
        <div>
          <span>待报名</span>
          <strong className="amber">{total - filled}</strong>
        </div>
        <div>
          <span>报名进度</span>
          <strong>{progress}%</strong>
          <div className="progress">
            <span style={{ width: progress + "%" }} />
          </div>
        </div>
      </div>
      <div className="toolbar">
        <div className="tabs">
          {room.parties.map((p) => (
            <button
              className={p.id === party.id ? "tab selected" : "tab"}
              key={p.id}
              onClick={() => {
                setPartyId(p.id);
                setSlotId(p.slots[0]?.id || "");
                setEditor(null);
                setRoleFilter("all");
                setName("");
              }}
            >
              {p.name}
              <small>
                {p.slots.filter((s) => s.player).length}/{p.slots.length}
              </small>
            </button>
          ))}
          {can("parties.create") && (
            <button
              className="icon-button"
              onClick={addParty}
              aria-label="新增分队"
              title="新增分队"
            >
              <Plus size={17} />
            </button>
          )}
        </div>
        <div className="view-switch">
          <button
            className={view === "cards" ? "chosen" : ""}
            onClick={() => setView("cards")}
            aria-label="卡片视图"
          >
            <LayoutGrid size={17} />
          </button>
          <button
            className={view === "list" ? "chosen" : ""}
            onClick={() => setView("list")}
            aria-label="表格视图"
          >
            <List size={17} />
          </button>
        </div>
      </div>
      <div className="board">
        <section className="roster">
          <div className="panel-heading">
            <div>
              {can("parties.update") ? (
                <input
                  key={`${party.id}:${party.description}`}
                  className="party-name"
                  aria-label="分队名称"
                  defaultValue={party.description}
                  disabled={saving}
                  onBlur={async (e) => {
                    const input = e.currentTarget;
                    const description = input.value.trim();

                    if (description === party.description) return;

                    const result = await sendCommand(
                      {
                        action: "party.update",
                        partyId: party.id,
                        description,
                      },
                      "队伍名称已更新",
                    );

                    if (!result) {
                      input.value = party.description;
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.currentTarget.blur();
                    }
                  }}
                />
              ) : (
                <h2 className="text-lg font-semibold">{party.description}</h2>
              )}
              <p>
                {party.slots.length} 个位置 ·{" "}
                {party.slots.filter((s) => s.player).length} 人报名
              </p>
            </div>
            <div className="panel-actions">
              {can("parties.create") && (
                <button
                  className="icon-button"
                  onClick={copyParty}
                  title="复制分队"
                  aria-label="复制分队"
                >
                  <Copy size={17} />
                </button>
              )}

              {can("parties.delete") && (
                <button
                  className="icon-button danger-button"
                  onClick={deleteParty}
                  disabled={room.parties.length <= 1}
                  title="删除分队"
                  aria-label="删除分队"
                >
                  <Trash2 size={17} />
                </button>
              )}
            </div>
          </div>
          <div className="filters">
            <button
              className={
                roleFilter === "all" ? "filter selected-filter" : "filter"
              }
              onClick={() => setRoleFilter("all")}
            >
              全部
            </button>
            {(Object.keys(roles) as Role[]).map((k) => (
              <button
                key={k}
                className={
                  roleFilter === k ? "filter selected-filter" : "filter"
                }
                onClick={() => setRoleFilter(k)}
              >
                <i style={{ background: roles[k].color }} />
                {roles[k].label}
              </button>
            ))}
          </div>
          <div className={view === "list" ? "slots table-mode" : "slots"}>
            {party.slots
              .filter((s) => roleFilter === "all" || s.role === roleFilter)
              .map((s) => (
                <button
                  className={[
                    "slot",
                    slot?.id === s.id ? "active-slot" : "",
                    canReorderSlots ? "draggable-slot" : "",
                    draggingSlotId === s.id ? "dragging-slot" : "",
                    dragTarget?.id === s.id
                      ? dragTarget.after
                        ? "drag-over-after"
                        : "drag-over-before"
                      : "",
                  ].join(" ")}
                  key={s.id}
                  style={{
                    borderLeftColor: roles[s.role].color,
                  }}
                  draggable={canReorderSlots}
                  onClick={() => selectSlot(s)}
                  onDragStart={(e) => {
                    if (!canReorderSlots) {
                      e.preventDefault();
                      return;
                    }

                    setDraggingSlotId(s.id);

                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", s.id);
                  }}
                  onDragOver={(e) => {
                    if (
                      !canReorderSlots ||
                      !draggingSlotId ||
                      draggingSlotId === s.id
                    ) {
                      return;
                    }

                    e.preventDefault();

                    e.dataTransfer.dropEffect = "move";

                    const rect = e.currentTarget.getBoundingClientRect();

                    setDragTarget({
                      id: s.id,
                      after: e.clientY > rect.top + rect.height / 2,
                    });
                  }}
                  onDrop={(e) => {
                    e.preventDefault();

                    const rect = e.currentTarget.getBoundingClientRect();

                    if (canReorderSlots && draggingSlotId) {
                      moveSlot(
                        draggingSlotId,
                        s.id,
                        e.clientY > rect.top + rect.height / 2,
                      );
                    }

                    finishSlotDrag();
                  }}
                  onDragEnd={finishSlotDrag}
                >
                  <GearIcon item={s.gear.weapon} small />
                  <div className="slot-body">
                    {canReorderSlots && (
                      <GripVertical size={16} className="slot-drag-handle" />
                    )}

                    <div className="slot-text">
                      <div className="slot-title">
                        <strong>{s.gear.weapon?.name || "未配置"}</strong>

                        <span style={{ color: roles[s.role].color }}>
                          {roles[s.role].label}
                        </span>
                      </div>

                      <small>{s.player || "等待团员认领"}</small>
                    </div>
                  </div>
                  {view === "list" && (
                    <div className="mini-gears">
                      {(
                        [
                          "head",
                          "armor",
                          "shoes",
                          "cape",
                          "food",
                          "potion",
                        ] as Category[]
                      ).map((c) => (
                        <GearIcon key={c} item={s.gear[c]} small />
                      ))}
                    </div>
                  )}
                  <span className={s.player ? "state filled" : "state empty"}>
                    {s.player ? (
                      <>
                        <Check size={13} /> 已报名
                      </>
                    ) : (
                      "待报名"
                    )}
                  </span>
                </button>
              ))}
          </div>
          {can("slots.create") && (
            <button
              className="add-slot"
              onClick={addSlot}
              disabled={saving || party.slots.length >= MAX_PARTY_SIZE}
            >
              <Plus size={17} />
              {party.slots.length >= MAX_PARTY_SIZE ? "队伍已满" : "新增位置"}(
              {party.slots.length}/{MAX_PARTY_SIZE})
            </button>
          )}
        </section>
        <aside
          className={mobileDetailOpen ? "detail mobile-detail-open" : "detail"}
          aria-label="配装详情"
        >
          <div className="mobile-detail-topbar">
            <button
              type="button"
              className="mobile-back-button"
              aria-label="返回队伍"
              onClick={() => setMobileDetailOpen(false)}
            >
              <ArrowLeft size={23} />
            </button>

            <div>
              <strong>配装详情</strong>
              <small>{party.name}</small>
            </div>
          </div>

          {notice && (
            <div className="mobile-detail-feedback" role="status">
              {notice}
            </div>
          )}
          {slot ? (
            <>
              <div className="panel-heading">
                <div>
                  <h2>配装详情</h2>
                  <p>
                    {party.name} · {roles[slot.role].label}
                  </p>
                </div>
                {can("slots.delete") && (
                  <button
                    className="icon-button danger-button"
                    onClick={deleteSlot}
                    title="删除当前位置"
                    aria-label="删除当前位置"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
              <div className="build-title">
                <GearIcon item={draftGear.weapon} />
                <div>
                  <h3>{draftGear.weapon?.name || "未配置武器"}</h3>
                  {can("slots.update") ? (
                    <select
                      value={slot.role}
                      aria-label="职业"
                      onChange={(e) =>
                        void sendCommand(
                          {
                            action: "slot.role",
                            slotId: slot.id,
                            role: e.target.value as Role,
                          },
                          "位置职业已更新",
                        )
                      }
                      disabled={saving}
                    >
                      {(Object.keys(roles) as Role[]).map((r) => (
                        <option value={r} key={r}>
                          {roles[r].label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span
                      style={{
                        color: roles[slot.role].color,
                        fontSize: "13px",
                      }}
                    >
                      {roles[slot.role].label}
                    </span>
                  )}
                </div>
              </div>
              <div className="gear-layout">
                {(
                  [
                    ["weapon", "offhand", "head", "armor", "shoes", "cape"],
                    ["potion", "food", "mount"],
                  ] as Category[][]
                ).map((group, index) => (
                  <div
                    key={index}
                    className={
                      index === 0
                        ? "gear-row gear-row-main"
                        : "gear-row gear-row-extra"
                    }
                  >
                    {group.map((c) => (
                      <button
                        key={c}
                        className="gear-cell"
                        disabled={!can("equipment.update")}
                        onClick={() => openEditor(c)}
                        title={
                          can("equipment.update")
                            ? "修改" + categoryLabels[c]
                            : categoryLabels[c]
                        }
                      >
                        <GearIcon item={draftGear[c]} />

                        <span>{draftGear[c]?.name || "未配置"}</span>

                        <small>{categoryLabels[c]}</small>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              {can("equipment.update") && editor && (
                <div className="gear-editor">
                  <div className="editor-heading">
                    <strong>选择{categoryLabels[editor]}</strong>

                    <button
                      className="icon-button"
                      onClick={() => setEditor(null)}
                      aria-label="关闭选择器"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="gear-picker">
                    <input
                      value={gearQuery}
                      placeholder="搜索装备名称 / Item ID"
                      onChange={(e) => {
                        setGearQuery(e.target.value);
                        setGearLimit(24);
                      }}
                    />

                    <div className="gear-picker-filters">
                      {editor === "weapon" && (
                        <select
                          value={gearFamily}
                          onChange={(e) => {
                            setGearFamily(e.target.value);
                            setGearLimit(24);
                          }}
                        >
                          <option value="all">全部武器</option>

                          {weaponFamilies.map((family) => (
                            <option key={family} value={family}>
                              {family}
                            </option>
                          ))}
                        </select>
                      )}

                      {isArmorEditor && (
                        <select
                          value={gearMaterial}
                          onChange={(e) => {
                            setGearMaterial(e.target.value);
                            setGearLimit(24);
                          }}
                        >
                          <option value="all">全部材质</option>

                          {armorMaterials.map((material) => (
                            <option key={material.id} value={material.id}>
                              {material.label}
                            </option>
                          ))}
                        </select>
                      )}

                      <select
                        value={gearTier}
                        onChange={(e) => {
                          setGearTier(e.target.value);
                          setGearLimit(24);
                        }}
                      >
                        <option value="all">全部阶级</option>

                        {[1, 2, 3, 4, 5, 6, 7, 8].map((t) => (
                          <option key={t} value={t}>
                            T{t}
                          </option>
                        ))}
                      </select>

                      <select
                        value={gearEnchant}
                        onChange={(e) => {
                          setGearEnchant(e.target.value);
                          setGearLimit(24);
                        }}
                      >
                        <option value="all">全部附魔</option>

                        {[0, 1, 2, 3, 4].map((e) => (
                          <option key={e} value={e}>
                            .{e}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="gear-picker-count">
                      共 {pickerItems.length} 件装备
                    </div>

                    <div className="gear-picker-grid">
                      {pickerItems.slice(0, gearLimit).map((item) => {
                        const current = draftGear[editor];

                        const selected =
                          current?.id === item.id &&
                          current.tier === item.tier &&
                          current.enchant === item.enchant;

                        return (
                          <button
                            type="button"
                            key={`${item.tier}_${item.id}@${item.enchant}`}
                            title={item.name}
                            aria-pressed={selected}
                            className={
                              selected
                                ? "gear-picker-item selected"
                                : "gear-picker-item"
                            }
                            onClick={() => selectEquipment(item)}
                          >
                            <GearIcon item={item} />

                            <span>{item.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    {pickerItems.length === 0 && (
                      <div className="library-empty">
                        没有符合筛选条件的装备
                      </div>
                    )}

                    {pickerItems.length > gearLimit && (
                      <button
                        type="button"
                        className="button wide gear-load-more"
                        onClick={() => setGearLimit((n) => n + 24)}
                      >
                        <ChevronDown size={17} />
                        加载更多装备
                      </button>
                    )}

                    <button
                      type="button"
                      className="button gear-clear-button"
                      disabled={!draftGear[editor]}
                      onClick={clearEquipment}
                    >
                      <Trash2 size={15} />
                      清除当前装备
                    </button>
                  </div>
                </div>
              )}
              <div className="claim">
                {slot.player ? (
                  <>
                    <span className="claimed">
                      <Check size={16} /> {slot.player} 已报名
                    </span>

                    {(room.registrationOpen || can("slots.clear_player")) && (
                      <button
                        className="button wide"
                        onClick={releaseSlot}
                        disabled={saving}
                      >
                        <LogOut size={15} />
                        释放位置
                      </button>
                    )}
                  </>
                ) : room.registrationOpen ? (
                  <form onSubmit={claim}>
                    <label>
                      游戏 ID
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="输入角色名称"
                        maxLength={24}
                        disabled={saving}
                        autoComplete="off"
                        required
                      />
                    </label>

                    <button
                      className="button wide claim-button"
                      type="submit"
                      disabled={saving || !name.trim()}
                    >
                      <UserCheck size={18} />

                      {saving ? "处理中..." : "报名这个位置"}
                    </button>
                  </form>
                ) : (
                  <div className="admin-readonly">目前报名已关闭</div>
                )}
              </div>

              {can("equipment.update") && (
                <div className="build-actions">
                  {hasUnsavedGear && (
                    <span className="unsaved-label">● 有未保存的配装修改</span>
                  )}

                  <div className="build-action-buttons">
                    <button
                      className="button"
                      disabled={!hasUnsavedGear || saving}
                      onClick={cancelBuild}
                    >
                      取消修改
                    </button>

                    <button
                      type="button"
                      className="button gold save-build-button"
                      disabled={!hasUnsavedGear || saving}
                      onClick={saveBuild}
                    >
                      <Save size={17} />

                      {saving ? "正在保存..." : "保存整套配装"}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="empty-detail">
              <Package size={28} />
              <h2>还没有位置</h2>
              <p>新增位置后可以配置装备。</p>
            </div>
          )}
        </aside>
      </div>
      <footer>
        <span>装备图标由 Albion Online Render 服务提供 · 非官方公会工具</span>
      </footer>
    </>
  );
}