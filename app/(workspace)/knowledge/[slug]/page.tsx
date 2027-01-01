import Link from "next/link";
import { notFound } from "next/navigation";
import PositioningDiagram from "@/app/components/knowledge/PositioningDiagram";
import { ArrowLeft, AlertCircle, ExternalLink, Pin } from "lucide-react";
import { KNOWLEDGE_ARTICLES, getKnowledgeArticle } from "@/lib/knowledge";

export function generateStaticParams() {
  return KNOWLEDGE_ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export default async function KnowledgeArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const article = getKnowledgeArticle(slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-[1000px]">
      <Link
        href="/knowledge"
        className="mb-5 inline-flex items-center gap-2 text-sm text-[#8c9aa5] transition-colors hover:text-[#d7b773]"
      >
        <ArrowLeft size={17} />
        返回知识库
      </Link>

      <article className="overflow-hidden rounded-xl border border-[#30373e] bg-[#191d21]">
        <header className="border-b border-[#30373e] p-5 md:p-8">
          <div className="mb-3 flex items-center gap-2 text-xs text-[#d7b773]">
            <span>{article.category}</span>

            {article.pinned && <Pin size={13} />}
          </div>

          <h1 className="text-2xl font-bold text-[#e9edf0] md:text-3xl">
            {article.title}
          </h1>

          {article.updatedAt && (
            <p className="mt-4 text-xs text-[#8c9aa5]">
              最后更新：{article.updatedAt}
            </p>
          )}
        </header>

        <div className="space-y-8 p-5 md:p-8">
          {article.sections.map((section, index) => (
            <section key={index} className="space-y-4">
              <h2 className="border-l-2 border-[#d7b773] pl-3 text-lg font-semibold text-[#e9edf0]">
                {section.title}
              </h2>

              {section.paragraphs?.map((paragraph, paragraphIndex) => (
                <p
                  key={paragraphIndex}
                  className="whitespace-pre-line leading-relaxed text-[#bcc6ce]"
                >
                  {paragraph}
                </p>
              ))}

              {section.bullets && (
                <ul className="list-disc space-y-2 pl-5 leading-relaxed text-[#bcc6ce] marker:text-[#d7b773]">
                  {section.bullets.map((bullet, bulletIndex) => (
                    <li key={bulletIndex} className="whitespace-pre-line">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}

              {section.diagram === "positioning" && <PositioningDiagram />}

              {section.image && (
                <figure>
                  <img
                    src={section.image.src}
                    alt={section.image.alt}
                    loading="lazy"
                    className="h-auto w-full rounded-lg border border-[#30373e]"
                  />

                  <figcaption className="mt-2 text-center text-xs text-[#8c9aa5]">
                    {section.image.alt}
                  </figcaption>
                </figure>
              )}

              {section.videoUrl && (
                <a
                  href={section.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button inline-flex items-center gap-2"
                >
                  <ExternalLink size={16} />
                  观看教学视频
                </a>
              )}

              {section.note && (
                <div className="flex items-start gap-3 rounded-lg border border-[#665538] bg-[#30291f] p-4">
                  <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-[#d7b773]"
                  />

                  <div>
                    <strong className="text-[#d7b773]">重点提醒</strong>

                    <p className="mt-1 leading-relaxed text-[#bcc6ce]">
                      {section.note}
                    </p>
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
