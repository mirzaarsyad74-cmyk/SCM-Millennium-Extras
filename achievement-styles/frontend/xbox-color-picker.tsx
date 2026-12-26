import { autoXboxColor, defaultXboxColor, isAutoXboxColor, normalizeXboxColor, xboxPalette } from './xbox-colors';
import { usePresentation } from './presentation';

export function XboxColorPicker({ value, onChange }: { value: unknown; onChange(color: string): void }) {
  const { t } = usePresentation();
  const isAuto = isAutoXboxColor(value);
  const color = normalizeXboxColor(value);
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '0 12px 16px' }}>
    <button type="button" aria-pressed={isAuto} onClick={() => onChange(autoXboxColor)} style={{
      display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 5, cursor: 'pointer',
      color: '#fff', fontSize: 13, fontWeight: 600, background: isAuto ? 'rgba(102,192,244,0.2)' : 'rgba(255,255,255,0.06)',
      border: isAuto ? '2px solid #fff' : '1px solid #ffffff40', width: 'fit-content',
    }}>
      <span style={{
        width: 22, height: 22, borderRadius: 4, flex: '0 0 22px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: 'conic-gradient(from 0deg, #66c0f4, #a855f7, #f97316, #22c55e, #66c0f4)',
        border: '1px solid #ffffff80', fontSize: 13, fontWeight: 700, textShadow: '0 1px 2px #000',
      }}>{isAuto ? '✓' : ''}</span>
      <span>{t('Auto (Follow game color)')}</span>
    </button>
    <div role="group" aria-label={t('Xbox color palette')} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {xboxPalette.map(item => <button key={item.color} type="button" aria-label={t(item.name)} aria-pressed={!isAuto && color === item.color}
        title={t(item.name)} onClick={() => onChange(item.color)} style={{
          width: 34, height: 34, padding: 0, flex: '0 0 34px', borderRadius: 5, background: item.color, cursor: 'pointer',
          border: !isAuto && color === item.color ? '3px solid #fff' : '2px solid #ffffff40', boxShadow: !isAuto && color === item.color ? '0 0 0 1px #111' : 'none',
          color: '#fff', fontSize: 19, lineHeight: '26px',
        }}>{!isAuto && color === item.color ? '✓' : ''}</button>)}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span>{t('Custom color')}</span>
        <input type="color" aria-label={t('Custom Xbox color')} value={color} onChange={event => onChange(event.target.value)}
          style={{ width: 48, height: 32, padding: 2, border: '1px solid #ffffff50', borderRadius: 4, cursor: 'pointer', background: 'transparent' }} />
      </label>
      <button type="button" onClick={() => onChange(autoXboxColor)}
        style={{ border: '1px solid #ffffff50', borderRadius: 4, color: 'inherit', background: 'transparent', padding: '6px 10px', cursor: 'pointer' }}>{t('Auto')}</button>
      <button type="button" onClick={() => onChange(defaultXboxColor)}
        style={{ border: '1px solid #ffffff50', borderRadius: 4, color: 'inherit', background: 'transparent', padding: '6px 10px', cursor: 'pointer' }}>{t('Reset Xbox color')}</button>
    </div>
  </div>;
}
