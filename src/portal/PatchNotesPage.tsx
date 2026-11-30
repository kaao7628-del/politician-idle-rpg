import React from 'react';
import { LATEST_PATCH, PATCH_NOTES, PATCH_TAG_META, PatchNote } from '../data/patchNotes';
import { getPlayHref, hrefFor, resolvePublicAsset } from '../router';
import { SectionHeader } from '../ui/SectionHeader';
import { TitlePlate } from '../ui/TitlePlate';
import { ChevronRightIcon, DownloadIcon, ScrollIcon, SwordIcon } from '../ui/icons/GameIcons';

interface PatchNotesPageProps {
  version?: string;
}

export const PatchNotesPage: React.FC<PatchNotesPageProps> = ({ version }) => {
  const selected: PatchNote =
    (version ? PATCH_NOTES.find((p) => p.version === version) : null) ?? LATEST_PATCH;

  const heroBg = selected.heroImage ? resolvePublicAsset(selected.heroImage) : null;

  return (
    <div className="max-w-[960px] mx-auto px-4 py-8 space-y-8">
      {/* Page Title */}
      <div className="text-center">
        <TitlePlate size="lg" ornate>
          여의도 패치노트
        </TitlePlate>
        <p className="mt-3 text-body sm:text-label text-tx-md">
          정치인 키우기: 여의도 무한대전 업데이트 내역과 밸런스 변경 기록
        </p>
      </div>

      {/* Version Selector List */}
      <section aria-label="패치 버전 목록">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PATCH_NOTES.map((note) => {
            const isSelected = note.version === selected.version;
            return (
              <a
                key={note.version}
                href={hrefFor(`/patch/${note.version}`)}
                aria-current={isSelected ? 'page' : undefined}
                className={`ui-frame p-4 transition-colors block ${
                  isSelected
                    ? 'ui-frame--ornate border-gold-400 bg-ink-850'
                    : 'hover:border-gold-500/80 opacity-85 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="num text-label px-2 py-0.5 rounded-xs bg-gold-900/90 text-gold-200 border border-gold-500/60">
                      v{note.version}
                    </span>
                    {note.version === LATEST_PATCH.version && (
                      <span className="text-badge px-1.5 py-0.5 rounded-xs bg-patina-900 text-patina-200 border border-patina-500/60">
                        최신
                      </span>
                    )}
                  </div>
                  <span className="num text-cap text-tx-lo">{note.date}</span>
                </div>
                <h2 className="font-display text-title text-tx-hi">「{note.title}」</h2>
                <p className="mt-1.5 text-cap text-tx-md line-clamp-2 leading-relaxed">
                  {note.highlights[0]}
                </p>
              </a>
            );
          })}
        </div>
      </section>

      {/* Selected Patch Detail */}
      <article className="space-y-6">
        {/* Highlight Banner */}
        <div className="ui-frame ui-frame--ornate overflow-hidden">
          <div className="relative p-5 sm:p-6">
            {heroBg && (
              <>
                <div
                  aria-hidden="true"
                  style={{ backgroundImage: `url(${heroBg})` }}
                  className="absolute inset-0 bg-cover bg-center opacity-25"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/65"
                />
              </>
            )}

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gold-700/50">
                <div className="flex flex-wrap items-center gap-2.5">
                  <TitlePlate size="sm" tone="gold">
                    v{selected.version}
                  </TitlePlate>
                  <h1 className="font-display text-h1 text-gold-100">
                    「{selected.title}」
                  </h1>
                </div>
                <span className="num text-body text-gold-300">{selected.date}</span>
              </div>

              <div className="mt-4">
                <p className="text-badge tracking-wider text-patina-300 mb-2.5">
                  주요 하이라이트
                </p>
                <ul className="space-y-2">
                  {selected.highlights.map((hl, idx) => (
                    <li
                      key={idx}
                      className="ui-slot px-3.5 py-2.5 flex items-start gap-2.5 text-body sm:text-label font-medium text-paper-100 leading-relaxed"
                    >
                      <span className="w-2 h-2 rotate-45 bg-gold-400 shrink-0 mt-1.5" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Tag Sections */}
        <div className="space-y-4">
          {selected.sections.map((section) => {
            const meta = PATCH_TAG_META[section.tag];
            return (
              <section key={section.tag} className="ui-frame p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-ink-700/70">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-badge px-2.5 py-1 rounded-xs tracking-wider ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="text-cap text-tx-lo num">{section.items.length}건</span>
                  </div>
                </div>

                <ul className="mt-3.5 space-y-2.5">
                  {section.items.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-body sm:text-[13px] text-tx-hi leading-relaxed"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 mt-2 ${meta.dotClass}`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <section className="ui-frame ui-frame--patina p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ScrollIcon size={22} className="shrink-0 mt-0.5" />
            <div>
              <SectionHeader
                title={`v${selected.version} 지금 체험해 보기`}
                subtitle="기존 세이브 자동 호환 · 당원 포인트 소급 지급"
                tone="patina"
                bordered={false}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a href={hrefFor('/download')} className="btn btn-ink btn-sm">
              <DownloadIcon size={15} />
              <span>APK 설치</span>
            </a>
            <a href={getPlayHref(true)} className="btn btn-gold btn-sm">
              <SwordIcon size={15} />
              <span>바로 플레이</span>
              <ChevronRightIcon size={14} />
            </a>
          </div>
        </section>
      </article>
    </div>
  );
};
