import type { Element } from '@engine';

export function elClass(e: Element): string {
  return e === '목' ? 'el-mok' : e === '화' ? 'el-hwa' : e === '토' ? 'el-to' : e === '금' ? 'el-geum' : 'el-su';
}

export function elHex(e: Element): string {
  return e === '목' ? '#5FA37E' : e === '화' ? '#D9695A' : e === '토' ? '#C2A063' : e === '금' ? '#A9B2BC' : '#5B8CAD';
}

export function EvidenceList({ items }: { items: string[] }) {
  return (
    <div className="evidence">
      {items.map((e, i) => (
        <span className="ev" key={`${e}-${i}`}>
          {e}
        </span>
      ))}
    </div>
  );
}
