import { useState, type ReactNode } from 'react';
import type { Element } from '@engine';

/** 오행 시그니처 컬러 — 화면·차트·인쇄에서 같은 값을 쓴다. */
export const ELEMENT_COLORS: Record<Element, string> = {
  목: '#6FA98A',
  화: '#D2765F',
  토: '#C6A063',
  금: '#B4BDC7',
  수: '#6B93B8',
};

export const ELEMENTS: Element[] = ['목', '화', '토', '금', '수'];

export function elClass(e: Element): string {
  return e === '목' ? 'el-mok' : e === '화' ? 'el-hwa' : e === '토' ? 'el-to' : e === '금' ? 'el-geum' : 'el-su';
}

export function elHex(e: Element): string {
  return ELEMENT_COLORS[e];
}

/** 오행 배지 — 점 하나 + 이름 + (선택) 음양 */
export function ElementBadge({ element, yinYang, subtle }: { element: Element; yinYang?: string; subtle?: boolean }) {
  return (
    <span className={`el-badge ${subtle ? 'subtle' : ''} ${elClass(element)}`}>
      <i style={{ background: elHex(element) }} />
      {element}
      {yinYang ? <em>{yinYang}</em> : null}
    </span>
  );
}

/** 근거 마이크로 칩 — 본문을 어지럽히지 않도록 작게, 한 줄에 모이게. */
export function EvidenceList({ items, dense }: { items: string[]; dense?: boolean }) {
  return (
    <div className={`evidence ${dense ? 'dense' : ''}`}>
      <span className="evidence-label">근거</span>
      <span className="evidence-chips">
        {items.map((e, i) => (
          <span className="ev" key={`${e}-${i}`}>
            {e}
          </span>
        ))}
      </span>
    </div>
  );
}

/** 섹션 머리 — 번호 + 규칙선 */
export function SectionHead({
  index,
  title,
  sub,
  right,
}: {
  index: string;
  title: string;
  sub?: string;
  right?: ReactNode;
}) {
  return (
    <div className="sec-head">
      <div className="sec-head-main">
        <span className="sec-index">{index}</span>
        <div>
          <h3>{title}</h3>
          {sub ? <p className="micro">{sub}</p> : null}
        </div>
      </div>
      {right ? <div className="sec-head-right">{right}</div> : null}
    </div>
  );
}

/** 보고서 안에서 쓰는 체크리스트 — 이 화면에서만 표시되고 저장하지 않는다. */
export function Checklist({ items, id }: { items: string[]; id: string }) {
  const [done, setDone] = useState<Set<number>>(() => new Set<number>());
  return (
    <ul className="checklist">
      {items.map((t, i) => {
        const on = done.has(i);
        return (
          <li key={`${id}-${i}`}>
            <button
              type="button"
              className={`check ${on ? 'on' : ''}`}
              aria-pressed={on}
              onClick={() =>
                setDone((prev) => {
                  const next = new Set(prev);
                  if (next.has(i)) next.delete(i);
                  else next.add(i);
                  return next;
                })
              }
            >
              <span className="check-box" aria-hidden>
                {on ? '✓' : ''}
              </span>
              <span className="check-text">{t}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
