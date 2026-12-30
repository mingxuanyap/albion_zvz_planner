"use client";
import { useEffect, useState } from "react";
import {
  Shield,
  Swords,
  Layers,
  LayoutGrid,
  List,
  CalendarDays,
  MapPin,
  Plus,
  Check,
  Copy,
  X,
  Package,
  Search,
  ImageOff,
  LogOut,
  Settings2,
  ArrowLeft,
  Trash2,
} from "lucide-react";
import {
  catalog,
  categories,
  categoryLabels,
  roles,
  initial,
  imageUrl,
  weaponFamilies,
  getWeaponFamily,
  armorMaterials,
  getArmorMaterial,
  type Gear,
  type Category,
  type Item,
  type Role,
  type Slot,
  type WarRoom,
} from "@/lib/data";
function GearIcon({ item, small = false }: { item?: Item; small?: boolean }) {
  const [failed, setFailed] = useState(false);
  const url = item ? imageUrl(item, small ? 64 : 128) : "";
  useEffect(() => setFailed(false), [url]);
  return (
    <div
      className={"gear-icon " + (small ? "small" : "")}
      title={item ? item.name : "无副手"}
    >
      {item && !failed ? (
        <img
          src={url}
          alt={item.name}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <ImageOff size={small ? 14 : 22} />
      )}
      {item && !small && (
        <span className="tier">
          {item.tier}.{item.enchant}
        </span>
      )}
    </div>
  );
}
const storageKey = "wp-zvz-room-v1";
const MAX_PARTY_SIZE = 20;

function createEmptySlot(): Slot {
  return {
    id: crypto.randomUUID(),
    role: "dps",
    player: "",
    gear: {},
  };
}

function getNextPartyName(parties: WarRoom["parties"]) {
  let number = 1;

  while (
    parties.some((p) => p.name === `PT ${String(number).padStart(2, "0")}`)
  ) {
    number++;
  }

  return `PT ${String(number).padStart(2, "0")}`;
}
export default function Home() {
  const [room, setRoom] = useState<WarRoom>(initial),
    [partyId, setPartyId] = useState("p1"),
    [slotId, setSlotId] = useState("4"),
    [view, setView] = useState<"cards" | "list">("cards"),
    [screen, setScreen] = useState<"room" | "library">("room"),
    [ready, setReady] = useState(false);
  const [name, setName] = useState(""),
    [editor, setEditor] = useState<Category | null>(null),
    [query, setQuery] = useState(""),
    [roleFilter, setRoleFilter] = useState<Role | "all">("all"),
    [eventEdit, setEventEdit] = useState(false),
    [notice, setNotice] = useState("");
  const [libraryCategory, setLibraryCategory] = useState<Category | "all">(
    "all",
  );

  const [gearMaterial, setGearMaterial] = useState("all");
  const [gearTier, setGearTier] = useState("6");
  const [gearEnchant, setGearEnchant] = useState("3");
  const [gearDrafts, setGearDrafts] = useState<Record<string, Gear>>({});

  const [gearQuery, setGearQuery] = useState("");
  const [gearFamily, setGearFamily] = useState("all");
  const [gearLimit, setGearLimit] = useState(24);

  const [libraryWeapon, setLibraryWeapon] = useState("all");
  const [libraryTier, setLibraryTier] = useState("all");
  const [libraryEnchant, setLibraryEnchant] = useState("all");
  const [libraryPage, setLibraryPage] = useState(1);
  const libraryPageSize = 48;

  const isArmorEditor =
    editor === "head" || editor === "armor" || editor === "shoes";

  const pickerItems = catalog.filter((item) => {
    if (item.category !== editor) return false;

    const keyword = gearQuery.trim().toLowerCase();

    const searchable = `
        ${item.name}
        ${item.enName || ""}
        ${item.id}
        T${item.tier}_${item.id}@${item.enchant}
    `.toLowerCase();

    if (!searchable.includes(keyword)) return false;

    if (
      editor === "weapon" &&
      gearFamily !== "all" &&
      getWeaponFamily(item.id) !== gearFamily
    ) {
      return false;
    }

    if (
      isArmorEditor &&
      gearMaterial !== "all" &&
      getArmorMaterial(item.id) !== gearMaterial
    ) {
      return false;
    }

    if (gearTier !== "all" && item.tier !== Number(gearTier)) {
      return false;
    }

    if (gearEnchant !== "all" && item.enchant !== Number(gearEnchant)) {
      return false;
    }

    return true;
  });

  const filteredItems = catalog.filter((item) => {
    const keyword = query.trim().toLowerCase();

    const matchesSearch = `${item.name} ${item.enName || ""} ${item.id}`
      .toLowerCase()
      .includes(keyword);

    const matchesCategory =
      libraryCategory === "all" || item.category === libraryCategory;

    const matchesWeapon =
      libraryCategory !== "weapon" ||
      libraryWeapon === "all" ||
      getWeaponFamily(item.id) === libraryWeapon;

    const matchesTier =
      libraryTier === "all" || item.tier === Number(libraryTier);

    const matchesEnchant =
      libraryEnchant === "all" || item.enchant === Number(libraryEnchant);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesWeapon &&
      matchesTier &&
      matchesEnchant
    );
  });

  const totalLibraryPages = Math.max(
    1,
    Math.ceil(filteredItems.length / libraryPageSize),
  );

  const paginatedItems = filteredItems.slice(
    (libraryPage - 1) * libraryPageSize,
    libraryPage * libraryPageSize,
  );

  useEffect(() => {
    try {
      const v = localStorage.getItem(storageKey);
      if (v) {
        const saved = JSON.parse(v);
        if (saved.parties?.length) setRoom(saved);
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(storageKey, JSON.stringify(room));
  }, [room, ready]);
  const party = room.parties.find((p) => p.id === partyId) || room.parties[0];
  const slot = party.slots.find((s) => s.id === slotId) || party.slots[0];
  const draftGear: Gear = slot ? gearDrafts[slot.id] || slot.gear : {};

  const hasUnsavedGear = Boolean(slot && gearDrafts[slot.id]);
  const allSlots = room.parties.flatMap((p) => p.slots);
  const filled = allSlots.filter((s) => s.player).length,
    total = allSlots.length,
    progress = total ? Math.round((filled / total) * 100) : 0;
  function updateSlot(patch: Partial<Slot>) {
    if (!slot) return;
    setRoom((old) => ({
      ...old,
      parties: old.parties.map((p) =>
        p.id === party.id
          ? {
              ...p,
              slots: p.slots.map((s) =>
                s.id === slot.id ? { ...s, ...patch } : s,
              ),
            }
          : p,
      ),
    }));
  }
  function selectSlot(s: Slot) {
    setSlotId(s.id);
    setName("");
    setEditor(null);
  }
  function addParty() {
    const id = crypto.randomUUID();

    const slots = Array.from({ length: MAX_PARTY_SIZE }, () =>
      createEmptySlot(),
    );

    setRoom((old) => ({
      ...old,
      parties: [
        ...old.parties,
        {
          id,
          name: getNextPartyName(old.parties),
          description: "新队伍",
          slots,
        },
      ],
    }));

    setPartyId(id);
    setSlotId(slots[0].id);
    setRoleFilter("all");
    setEditor(null);
    setName("");
  }
  function copyParty() {
    const id = crypto.randomUUID();
    setRoom((old) => ({
      ...old,
      parties: [
        ...old.parties,
        {
          ...party,
          id,
          name: getNextPartyName(old.parties),
          slots: party.slots.map((s) => ({
            ...s,
            id: crypto.randomUUID(),
            player: "",
          })),
        },
      ],
    }));
    setPartyId(id);
    setRoleFilter("all");
    setSlotId("");
    setEditor(null);
    setName("");
  }
  function addSlot() {
    if (party.slots.length >= MAX_PARTY_SIZE) {
      setNotice("每个队伍最多只能有 20 人");
      return;
    }

    const newSlot = createEmptySlot();

    setRoom((old) => ({
      ...old,
      parties: old.parties.map((p) =>
        p.id === party.id
          ? {
              ...p,
              slots: [...p.slots, newSlot],
            }
          : p,
      ),
    }));

    setSlotId(newSlot.id);
    setRoleFilter("all");
    setEditor(null);
    setName("");
  }
  function deleteParty() {
    if (room.parties.length <= 1) {
      setNotice("至少需要保留一个队伍");
      return;
    }

    if (!window.confirm(`确定删除 ${party.name} 及里面的所有成员和配装吗？`)) {
      return;
    }
    removeGearDrafts(party.slots.map((s) => s.id));

    const remaining = room.parties.filter((p) => p.id !== party.id);

    setRoom((old) => ({
      ...old,
      parties: remaining,
    }));

    setPartyId(remaining[0].id);
    setSlotId(remaining[0].slots[0]?.id || "");
    setRoleFilter("all");
    setEditor(null);
    setName("");
    setNotice("队伍已删除");
  }
  function deleteSlot() {
    if (!slot) return;

    const message = slot.player
      ? `确定删除 ${slot.player} 的位置及配装吗？`
      : "确定删除这个位置吗？";

    if (!window.confirm(message)) return;
    removeGearDrafts([slot.id]);

    const remaining = party.slots.filter((s) => s.id !== slot.id);

    setRoom((old) => ({
      ...old,
      parties: old.parties.map((p) =>
        p.id === party.id
          ? {
              ...p,
              slots: remaining,
            }
          : p,
      ),
    }));

    setSlotId(remaining[0]?.id || "");
    setEditor(null);
    setName("");
    setNotice("位置已删除");
  }
  function openEditor(c: Category) {
    if (c === "offhand" && draftGear.weapon?.id.startsWith("2H_")) {
      window.alert("双手武器不能装备副手");
      return;
    }

    const current = draftGear[c];

    const defaults: Record<Category, [number, number]> = {
      weapon: [6, 3],
      offhand: [6, 3],
      head: [5, 3],
      armor: [6, 3],
      shoes: [5, 3],
      cape: [6, 1],
      food: [8, 2],
      potion: [7, 0],
      mount: [6, 0],
    };

    setEditor(c);
    setGearQuery("");
    setGearFamily("all");
    setGearMaterial("all");
    setGearLimit(24);

    setGearTier(String(current?.tier ?? defaults[c][0]));

    setGearEnchant(String(current?.enchant ?? defaults[c][1]));
  }

  function selectEquipment(item: Item) {
    if (!slot) return;

    setGearDrafts((old) => {
      const gear = {
        ...(old[slot.id] || slot.gear),
        [item.category]: item,
      };

      if (item.category === "weapon" && item.id.startsWith("2H_")) {
        delete gear.offhand;
      }

      return {
        ...old,
        [slot.id]: gear,
      };
    });
  }

  function removeGearDrafts(ids: string[]) {
    setGearDrafts((old) => {
      const next = { ...old };

      ids.forEach((id) => delete next[id]);

      return next;
    });
  }

  function saveBuild() {
    if (!slot || !hasUnsavedGear) return;

    updateSlot({
      gear: { ...draftGear },
    });

    removeGearDrafts([slot.id]);
    setEditor(null);
    setNotice("整套配装已保存");
  }

  function cancelBuild() {
    if (!slot || !hasUnsavedGear) return;

    if (!window.confirm("确定放弃这次配装修改吗？")) {
      return;
    }

    removeGearDrafts([slot.id]);
    setEditor(null);
    setNotice("已取消配装修改");
  }

  function clearEquipment() {
    if (!slot || !editor) return;

    setGearDrafts((old) => {
      const gear = {
        ...(old[slot.id] || slot.gear),
      };

      delete gear[editor];

      return {
        ...old,
        [slot.id]: gear,
      };
    });
  }

  function claim(e: React.FormEvent) {
    e.preventDefault();
    const player = name.trim();
    if (!player) return;
    if (allSlots.some((s) => s.player.toLowerCase() === player.toLowerCase())) {
      setNotice("这名玩家已经认领其他位置。");
      return;
    }
    updateSlot({ player });
    setName("");
    setNotice("位置认领成功");
  }
  return (
    <div className="shell">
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
        <div className="nav-caption">GUILD WORKSPACE</div>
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
        <div className="sidebar-bottom">
          <div className="avatar">WP</div>
          <div>
            <strong>Western Paradise</strong>
            <small>本地开发模式</small>
          </div>
        </div>
      </aside>
      <main className="main">
        <div className="topline">
          <span>
            公会管理 <b>/</b> {screen === "room" ? "ZvZ 作战室" : "装备库"}
          </span>
          <span className="live">
            <span />
            本地原型
          </span>
        </div>
        {screen === "library" ? (
          <>
            <header className="hero">
              <div>
                <p className="eyebrow">EQUIPMENT LIBRARY</p>
                <h1>装备库</h1>
                <p>通过 Albion Render API 加载装备图片。</p>
              </div>
              <button onClick={() => setScreen("room")} className="button">
                <ArrowLeft size={16} /> 返回作战室
              </button>
            </header>
            <div className="library-toolbar">
              <div className="search">
                <Search size={18} />

                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setLibraryPage(1);
                  }}
                  placeholder="搜索中文、英文名称或 Item ID"
                />
              </div>

              <div className="library-filters">
                <select
                  value={libraryCategory}
                  onChange={(e) => {
                    setLibraryCategory(e.target.value as Category | "all");
                    setLibraryWeapon("all");
                    setLibraryPage(1);
                  }}
                >
                  <option value="all">全部装备</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {categoryLabels[category]}
                    </option>
                  ))}
                </select>

                {libraryCategory === "weapon" && (
                  <select
                    value={libraryWeapon}
                    onChange={(e) => {
                      setLibraryWeapon(e.target.value);
                      setLibraryPage(1);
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

                <select
                  value={libraryTier}
                  onChange={(e) => {
                    setLibraryTier(e.target.value);
                    setLibraryPage(1);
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
                  value={libraryEnchant}
                  onChange={(e) => {
                    setLibraryEnchant(e.target.value);
                    setLibraryPage(1);
                  }}
                >
                  <option value="all">全部附魔</option>

                  {[0, 1, 2, 3, 4].map((e) => (
                    <option key={e} value={e}>
                      .{e}
                    </option>
                  ))}
                </select>

                <button
                  className="button"
                  onClick={() => {
                    setQuery("");
                    setLibraryCategory("all");
                    setLibraryWeapon("all");
                    setLibraryTier("all");
                    setLibraryEnchant("all");
                    setLibraryPage(1);
                  }}
                >
                  重置筛选
                </button>
              </div>
            </div>

            <div className="library-result">
              共找到 {filteredItems.length} 件装备记录
            </div>

            <div className="catalog">
              {paginatedItems.map((item) => (
                <div
                  className="catalog-item"
                  key={`${item.tier}_${item.id}@${item.enchant}`}
                >
                  <GearIcon item={item} />

                  <div>
                    <strong>{item.name}</strong>

                    <small>{item.enName}</small>

                    <small>
                      {categoryLabels[item.category]} · T{item.tier}.
                      {item.enchant}
                    </small>

                    {item.category === "weapon" && (
                      <small>{getWeaponFamily(item.id)}</small>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {filteredItems.length === 0 && (
              <div className="library-empty">没有找到符合条件的装备</div>
            )}

            <div className="library-pagination">
              <button
                className="button"
                disabled={libraryPage === 1}
                onClick={() => setLibraryPage(1)}
              >
                首页
              </button>

              <button
                className="button"
                disabled={libraryPage === 1}
                onClick={() => setLibraryPage((p) => p - 1)}
              >
                上一页
              </button>

              <span>
                {libraryPage} / {totalLibraryPages}
              </span>

              <button
                className="button"
                disabled={libraryPage >= totalLibraryPages}
                onClick={() => setLibraryPage((p) => p + 1)}
              >
                下一页
              </button>

              <button
                className="button"
                disabled={libraryPage >= totalLibraryPages}
                onClick={() => setLibraryPage(totalLibraryPages)}
              >
                末页
              </button>
            </div>
          </>
        ) : (
          <>
            <header className="hero">
              <div>
                <p className="eyebrow">
                  <CalendarDays size={14} /> {room.date.replace("T", " ")}
                </p>
                <h1>{room.title}</h1>
                <p>
                  <MapPin size={15} /> {room.location} <span>·</span> Western
                  Paradise
                </p>
              </div>
              <button
                onClick={() => setEventEdit(!eventEdit)}
                className="button"
              >
                <Settings2 size={16} /> 活动设置
              </button>
            </header>
            {eventEdit && (
              <section className="event-form">
                <label>
                  活动名称
                  <input
                    value={room.title}
                    onChange={(e) =>
                      setRoom({ ...room, title: e.target.value })
                    }
                  />
                </label>
                <label>
                  时间
                  <input
                    type="datetime-local"
                    value={room.date}
                    onChange={(e) => setRoom({ ...room, date: e.target.value })}
                  />
                </label>
                <label>
                  集合地点
                  <input
                    value={room.location}
                    onChange={(e) =>
                      setRoom({ ...room, location: e.target.value })
                    }
                  />
                </label>
                <button
                  className="button gold"
                  onClick={() => setEventEdit(false)}
                >
                  完成
                </button>
              </section>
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
                <strong>
                  {room.parties.length.toString().padStart(2, "0")}
                </strong>
              </div>
              <div>
                <span>待认领</span>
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
                <button
                  className="icon-button"
                  onClick={addParty}
                  aria-label="新增分队"
                  title="新增分队"
                >
                  <Plus size={17} />
                </button>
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
                    <input
                      className="party-name"
                      aria-label="分队名称"
                      value={party.description}
                      onChange={(e) =>
                        setRoom((old) => ({
                          ...old,
                          parties: old.parties.map((p) =>
                            p.id === party.id
                              ? { ...p, description: e.target.value }
                              : p,
                          ),
                        }))
                      }
                    />
                    <p>
                      {party.slots.length} 个位置 ·{" "}
                      {party.slots.filter((s) => s.player).length} 人报名
                    </p>
                  </div>
                  <div className="panel-actions">
                    <button
                      className="icon-button"
                      onClick={copyParty}
                      title="复制分队"
                      aria-label="复制分队"
                    >
                      <Copy size={17} />
                    </button>

                    <button
                      className="icon-button danger-button"
                      onClick={deleteParty}
                      disabled={room.parties.length <= 1}
                      title="删除分队"
                      aria-label="删除分队"
                    >
                      <Trash2 size={17} />
                    </button>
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
                    .filter(
                      (s) => roleFilter === "all" || s.role === roleFilter,
                    )
                    .map((s) => (
                      <button
                        className={
                          "slot " + (slot?.id === s.id ? "active-slot" : "")
                        }
                        key={s.id}
                        style={{ borderLeftColor: roles[s.role].color }}
                        onClick={() => selectSlot(s)}
                      >
                        <GearIcon item={s.gear.weapon} small />
                        <div className="slot-body">
                          <div>
                            <strong>{s.gear.weapon?.name || "未配置"}</strong>
                            <span style={{ color: roles[s.role].color }}>
                              {roles[s.role].label}
                            </span>
                          </div>
                          <small>{s.player || "等待团员认领"}</small>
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
                        <span
                          className={s.player ? "state filled" : "state empty"}
                        >
                          {s.player ? (
                            <>
                              <Check size={13} /> 已报名
                            </>
                          ) : (
                            "待认领"
                          )}
                        </span>
                      </button>
                    ))}
                </div>
                <button
                  className="add-slot"
                  onClick={addSlot}
                  disabled={party.slots.length >= MAX_PARTY_SIZE}
                >
                  <Plus size={17} />
                  {party.slots.length >= MAX_PARTY_SIZE
                    ? "队伍已满"
                    : "新增位置"}
                  ({party.slots.length}/20)
                </button>
              </section>
              <aside className="detail">
                {slot ? (
                  <>
                    <div className="panel-heading">
                      <div>
                        <h2>配装详情</h2>
                        <p>
                          {party.name} · {roles[slot.role].label}
                        </p>
                      </div>
                      <button
                        className="icon-button danger-button"
                        onClick={deleteSlot}
                        title="删除当前位置"
                        aria-label="删除当前位置"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                    <div className="build-title">
                      <GearIcon item={draftGear.weapon} />
                      <div>
                        <h3>{draftGear.weapon?.name || "未配置武器"}</h3>
                        <select
                          value={slot.role}
                          aria-label="职业"
                          onChange={(e) =>
                            updateSlot({ role: e.target.value as Role })
                          }
                        >
                          {(Object.keys(roles) as Role[]).map((r) => (
                            <option value={r} key={r}>
                              {roles[r].label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="gear-layout">
                      {(
                        [
                          [
                            "weapon",
                            "offhand",
                            "head",
                            "armor",
                            "shoes",
                            "cape",
                          ],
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
                              onClick={() => openEditor(c)}
                              title={"修改" + categoryLabels[c]}
                            >
                              <GearIcon item={draftGear[c]} />

                              <span>{draftGear[c]?.name || "未配置"}</span>

                              <small>{categoryLabels[c]}</small>
                            </button>
                          ))}
                        </div>
                      ))}
                    </div>
                    {editor && (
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
                              className="button wide"
                              onClick={() => setGearLimit((n) => n + 24)}
                            >
                              加载更多
                            </button>
                          )}

                          <button
                            className="button wide"
                            disabled={!draftGear[editor]}
                            onClick={clearEquipment}
                          >
                            清除此装备
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="claim">
                      {slot.player ? (
                        <>
                          <span className="claimed">
                            <Check size={16} /> {slot.player} 已认领
                          </span>
                          <button
                            className="button wide"
                            onClick={() => {
                              updateSlot({ player: "" });
                              setNotice("位置已释放");
                            }}
                          >
                            <LogOut size={15} /> 释放位置
                          </button>
                        </>
                      ) : (
                        <form onSubmit={claim}>
                          <label>
                            游戏 ID
                            <input
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="输入角色名称"
                              maxLength={24}
                              required
                            />
                          </label>
                          <button className="button gold wide" type="submit">
                            认领这个位置
                          </button>
                        </form>
                      )}
                    </div>

                    <div className="build-actions">
                      {hasUnsavedGear && (
                        <span className="unsaved-label">
                          ● 有未保存的配装修改
                        </span>
                      )}

                      <div className="build-action-buttons">
                        <button
                          className="button"
                          disabled={!hasUnsavedGear}
                          onClick={cancelBuild}
                        >
                          取消修改
                        </button>

                        <button
                          className="button gold"
                          disabled={!hasUnsavedGear}
                          onClick={saveBuild}
                        >
                          <Check size={17} />
                          保存整套配装
                        </button>
                      </div>
                    </div>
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
              <span>
                装备图标由 Albion Online Render 服务提供 · 非官方公会工具
              </span>
              <span aria-live="polite">
                {notice || "仅保存在当前浏览器，尚未连接数据库"}
              </span>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
