"use client";

import { useState } from "react";
import Link from "next/link";

import { Search, BookOpen, ChevronRight, SearchX } from "lucide-react";

import { KNOWLEDGE_ARTICLES, KNOWLEDGE_CATEGORIES } from "@/lib/knowledge";

export default function KnowledgePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("全部");

  const keyword = query.trim().toLowerCase();

  const filteredArticles = KNOWLEDGE_ARTICLES.filter((article) => {
    const matchesCategory =
      category === "全部" || article.category === category;

    const matchesQuery = [
      article.title,
      article.description,
      article.category,
      ...article.sections.flatMap((section) => [
        section.title,
        ...(section.paragraphs ?? []),
        ...(section.bullets ?? []),
        section.note ?? "",
      ]),
    ]
      .join(" ")
      .toLowerCase()
      .includes(keyword);

    return matchesCategory && matchesQuery;
  }).sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <header className="hero">
        <div>
          <h1>ZvZ 知识库</h1>

          <p>团战教学、职业指南与公会作战规范</p>
        </div>
      </header>

      <div className="mb-5 space-y-4 rounded-xl border border-[#30373e] bg-[#191d21] p-4">
        <div className="knowledge-search flex items-center gap-3 rounded-md border border-[#343d45] bg-[#11161b] px-3 focus-within:border-[#d7b773]">
          {" "}
          <Search size={18} className="shrink-0 text-[#8c9aa5]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索知识、职业或关键词"
            aria-label="搜索知识"
            className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none focus-visible:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {["全部", ...KNOWLEDGE_CATEGORIES].map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
              className={`rounded-md border px-3 py-2 text-xs transition-colors ${
                category === item
                  ? "border-[#78613b] bg-[#30291f] text-[#d7b773]"
                  : "border-[#343d45] bg-[#20262b] text-[#8c9aa5] hover:text-white"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 text-sm text-[#8c9aa5]">
        共找到 {filteredArticles.length} 篇文章
      </div>

      <div className="grid gap-3">
        {filteredArticles.map((article) => (
          <Link
            key={article.slug}
            href={`/knowledge/${article.slug}`}
            prefetch={false}
            className="flex items-center gap-4 rounded-xl border border-[#30373e] bg-[#191d21] p-4 transition-colors hover:border-[#78613b] hover:bg-[#20262b]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#665538] bg-[#30291f] text-[#d7b773]">
              <BookOpen size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-[#e9edf0]">
                  {article.title}
                </h2>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                <span className="text-[#d7b773]">{article.category}</span>

                {article.updatedAt && (
                  <span className="text-[#8c9aa5]">{article.updatedAt}</span>
                )}
              </div>
            </div>

            <ChevronRight size={18} className="shrink-0 text-[#8c9aa5]" />
          </Link>
        ))}
      </div>

      {filteredArticles.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-[#30373e] bg-[#191d21] px-5 py-12 text-[#8c9aa5]">
          <SearchX size={30} />

          <p>没有找到符合条件的文章</p>

          <button
            type="button"
            className="button"
            onClick={() => {
              setQuery("");
              setCategory("全部");
            }}
          >
            重置筛选
          </button>
        </div>
      )}
    </div>
  );
}
