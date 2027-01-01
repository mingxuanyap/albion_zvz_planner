"use client";

import { Search, ArrowLeft } from "lucide-react";

import {
  categories,
  categoryLabels,
  weaponFamilies,
  getWeaponFamily,
  armorMaterials,
  type Category,
} from "@/lib/data";

import { useWorkspace } from "@/app/components/workspace/WorkspaceProvider";
import GearIcon from "@/app/components/workspace/GearIcon";

export default function EquipmentPage() {
  const {
    filteredItems,
    goToLibraryPage,
    hasLibraryFilters,
    libraryCategory,
    libraryEnchant,
    libraryIsArmor,
    libraryMaterial,
    libraryPage,
    libraryResultRef,
    libraryTier,
    libraryWeapon,
    paginatedItems,
    query,
    setLibraryCategory,
    setLibraryEnchant,
    setLibraryMaterial,
    setLibraryPage,
    setLibraryTier,
    setLibraryWeapon,
    setQuery,
    setScreen,
    totalLibraryPages,
  } = useWorkspace();

  return (
    <>
      <header className="hero library-hero">
        <div>
          <h1>装备库</h1>
          <p className="library-description">通过 Albion 加载装备图片</p>
        </div>
        <button
          onClick={() => setScreen("room")}
          className="button library-return"
        >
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

        <div
          className={`library-filters ${
            libraryCategory === "weapon" || libraryIsArmor
              ? "has-subcategory"
              : ""
          }`}
        >
          <select
            className="library-category"
            value={libraryCategory}
            onChange={(e) => {
              setLibraryCategory(e.target.value as Category | "all");
              setLibraryWeapon("all");
              setLibraryMaterial("all");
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

          {libraryIsArmor && (
            <select
              value={libraryMaterial}
              aria-label="防具材质"
              onChange={(e) => {
                setLibraryMaterial(e.target.value);
                setLibraryPage(1);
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
            className={`button library-reset ${
              !hasLibraryFilters ? "library-reset-idle" : ""
            }`}
            onClick={() => {
              setQuery("");
              setLibraryCategory("all");
              setLibraryWeapon("all");
              setLibraryMaterial("all");
              setLibraryTier("all");
              setLibraryEnchant("all");
              setLibraryPage(1);
            }}
          >
            重置筛选
          </button>
        </div>
      </div>

      <div className="library-result" ref={libraryResultRef}>
        <span>共找到 {filteredItems.length} 件装备</span>

        <span className="library-mobile-page">
          {libraryPage} / {totalLibraryPages} 页
        </span>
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
                {categoryLabels[item.category]} · T{item.tier}.{item.enchant}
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
          onClick={() => goToLibraryPage(1)}
        >
          首页
        </button>

        <button
          className="button"
          disabled={libraryPage === 1}
          onClick={() => goToLibraryPage(libraryPage - 1)}
        >
          上一页
        </button>

        <span>
          {libraryPage} / {totalLibraryPages}
        </span>

        <button
          className="button"
          disabled={libraryPage >= totalLibraryPages}
          onClick={() => goToLibraryPage(libraryPage + 1)}
        >
          下一页
        </button>

        <button
          className="button"
          disabled={libraryPage >= totalLibraryPages}
          onClick={() => goToLibraryPage(totalLibraryPages)}
        >
          末页
        </button>
      </div>
    </>
  );
}
