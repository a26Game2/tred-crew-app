import { useState, type CSSProperties, type ReactNode } from 'react';

export type AvatarConfig = {
  gender: 'MASCULINE' | 'FEMININE';
  skinTone: 'LIGHT' | 'WARM' | 'TAN' | 'DEEP';
  hairStyle: 'CLASSIC' | 'SHORT' | 'SPIKY' | 'BOB' | 'LONG';
  hairColor: string;
  outfitStyle: 'TRED' | 'CASUAL' | 'FORMAL' | 'CREATIVE';
  outfitColor: string;
  accessory: 'NONE' | 'GLASSES' | 'HEADPHONES' | 'CAP';
};

export const DEFAULT_AVATAR: AvatarConfig = { gender: 'MASCULINE', skinTone: 'WARM', hairStyle: 'CLASSIC', hairColor: '#4A2E24', outfitStyle: 'TRED', outfitColor: '#567345', accessory: 'NONE' };
const skinColors: Record<AvatarConfig['skinTone'], string> = { LIGHT: '#F7D8C2', WARM: '#E9B58F', TAN: '#C9865D', DEEP: '#81503A' };
const skinOptions: Array<[AvatarConfig['skinTone'], string]> = [['LIGHT', 'Sáng'], ['WARM', 'Ấm'], ['TAN', 'Nâu'], ['DEEP', 'Đậm']];
const hairOptions: Array<[AvatarConfig['hairStyle'], string]> = [['CLASSIC', 'Cổ điển'], ['SHORT', 'Ngắn'], ['SPIKY', 'Dựng'], ['BOB', 'Bob'], ['LONG', 'Dài']];
const outfitOptions: Array<[AvatarConfig['outfitStyle'], string]> = [['TRED', 'TRED'], ['CASUAL', 'Đời thường'], ['FORMAL', 'Công sở'], ['CREATIVE', 'Sáng tạo']];
const accessoryOptions: Array<[AvatarConfig['accessory'], string]> = [['NONE', 'Không'], ['GLASSES', 'Kính'], ['HEADPHONES', 'Tai nghe'], ['CAP', 'Mũ']];
const hairColors = ['#4A2E24', '#1F2937', '#8B4B32', '#D4A24C', '#6E4B8B', '#567345'];
const outfitColors = ['#567345', '#3476ED', '#F26522', '#B53AC9', '#374151'];

function AvatarHairBack({ style, color, feminine }: { style: AvatarConfig['hairStyle']; color: string; feminine: boolean }) {
  if (style === 'BOB') return <path d="M50 79c0-42 27-60 61-60s61 20 61 63v56l-22 9-12-55H82l-12 55-20-9V79Z" fill={color}/>;
  if (style === 'LONG') return <path d="M48 81c0-43 28-63 63-63s64 21 64 65v99l-28 8-10-100H84L74 190l-27-8 1-101Z" fill={color}/>;
  if (style === 'CLASSIC' && feminine) return <path d="M51 79c2-40 27-59 61-59s58 18 61 58l-9 67-21-8-5-48H83l-5 48-21 8-6-66Z" fill={color}/>;
  return null;
}

function AvatarHair({ style, color, feminine }: { style: AvatarConfig['hairStyle']; color: string; feminine: boolean }) {
  const shade = '#160d0a';
  if (style === 'SHORT') return <g><path d="M57 91C55 48 82 28 111 28s55 19 53 58c-15-9-28-13-47-13-25 0-42 7-60 18Z" fill={color}/><path d="M64 71c22-23 58-31 91-8-31-11-59-5-91 8Z" fill={shade} opacity=".16"/></g>;
  if (style === 'SPIKY') return <g><path d="m55 91 3-38 16 8 8-30 17 18 15-27 12 27 25-18-2 27 20-4-8 38c-27-22-75-23-106-1Z" fill={color}/><path d="M66 72c27-18 60-20 91-4-28-7-58-4-91 4Z" fill={shade} opacity=".15"/></g>;
  if (style === 'BOB') return <g><path d="M54 85c1-39 25-61 58-61s56 20 58 57c-18-12-34-17-49-16l-9 20-10-18-17 18-8-14-23 14Z" fill={color}/><path d="M64 59c25-23 62-25 93-3-31-12-61-7-93 3Z" fill={shade} opacity=".14"/></g>;
  if (style === 'LONG') return <g><path d="M53 83c2-39 25-60 58-60s57 21 60 58c-18-11-34-16-51-15l-10 19-9-18-18 18-7-14-23 12Z" fill={color}/><path d="M64 58c27-23 64-24 94-2-32-12-62-7-94 2Z" fill={shade} opacity=".15"/></g>;
  return <g><path d="M53 86c-1-38 22-62 57-64 34-2 59 18 61 56-16-11-29-16-48-16l-11 22-8-19-16 20-6-14-29 15Z" fill={color}/><path d="M66 57c25-25 64-28 91-3-31-14-60-8-91 3Z" fill={shade} opacity=".16"/><path d="m83 66 22-22-5 31-17-9Zm30-6 19-20-8 31-11-11Z" fill={color}/></g>;
}

function AvatarOutfit({ style, color }: { style: AvatarConfig['outfitStyle']; color: string }) {
  const torso = "M74 156c7-18 22-26 37-26s31 8 38 26l5 55H68l6-55Z";
  if (style === 'FORMAL') return <g><path d={torso} fill="#26313d"/><path d="m94 135 17 20 17-20 9 76H84l10-76Z" fill="#fff"/><path d="m111 151-7 13 7 25 7-25-7-13Z" fill={color}/><path d="m92 134 19 17-18 13-11-22 10-8Zm38 0-19 17 18 13 11-22-10-8Z" fill="#344151"/></g>;
  if (style === 'CASUAL') return <g><path d={torso} fill={color}/><path d="M84 147c17 9 37 9 54 0" fill="none" stroke="#fff" strokeWidth="5" opacity=".7"/><path d="M74 183h76" stroke="#fff" strokeWidth="8" opacity=".18"/></g>;
  if (style === 'CREATIVE') return <g><path d={torso} fill={color}/><path d="m76 158 65 53h-28l-42-35 5-18Z" fill="#fff" opacity=".24"/><path d="m99 132 12 16 12-16" fill="none" stroke="#fff" strokeWidth="4"/></g>;
  return <g><path d={torso} fill={color}/><path d="m91 134 20 17 20-17" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round"/><path d="M111 151v57" stroke="#fff" strokeWidth="3" opacity=".8"/><circle cx="111" cy="169" r="9" fill="#fff"/><text x="111" y="173" textAnchor="middle" fontSize="10" fontWeight="800" fill={color}>T</text></g>;
}

function AvatarAccessory({ type, color }: { type: AvatarConfig['accessory']; color: string }) {
  if (type === 'GLASSES') return <g fill="none" stroke="#26313d" strokeWidth="5"><circle cx="87" cy="103" r="17"/><circle cx="135" cy="103" r="17"/><path d="M104 103h14M70 98l-14-5m96 5 14-5"/></g>;
  if (type === 'HEADPHONES') return <g><path d="M57 105V85c0-40 25-62 54-62s54 22 54 62v20" fill="none" stroke="#303b48" strokeWidth="9"/><rect x="49" y="91" width="18" height="42" rx="8" fill="#303b48"/><rect x="155" y="91" width="18" height="42" rx="8" fill="#303b48"/></g>;
  if (type === 'CAP') return <g><path d="M59 61c9-30 31-43 56-43 27 0 47 15 52 45-34-8-72-8-108-2Z" fill={color}/><path d="M109 57c27-3 50 0 72 9-20 7-42 8-66 3l-6-12Z" fill={color}/><path d="M65 50c28-13 62-15 94 1" fill="none" stroke="#fff" strokeWidth="3" opacity=".25"/></g>;
  return null;
}

export function CrewAvatar({ config, size = 150, animated = false }: { config?: AvatarConfig | null; size?: number; animated?: boolean }) {
  if (!config) return <div className={`crew-avatar tiger-default ${animated ? 'animated' : ''}`} style={{ '--avatar-size': `${size}px` } as CSSProperties} aria-label="Nhân vật Cổ điển TRED"><img src="/assets/tred-classic-tiger.png" alt=""/></div>;
  const skin = skinColors[config.skinTone];
  const feminine = config.gender === 'FEMININE';
  return <div className={`crew-avatar svg-avatar ${animated ? 'animated' : ''}`} style={{ '--avatar-size': `${size}px` } as CSSProperties} aria-hidden="true"><svg className="avatar-svg" viewBox="0 0 222 260" role="img">
    <ellipse cx="111" cy="244" rx="58" ry="10" fill="#233044" opacity=".16"/>
    <AvatarHairBack style={config.hairStyle} color={config.hairColor} feminine={feminine}/>
    <path d="M82 198v34" stroke="#26313d" strokeWidth="22" strokeLinecap="round"/><path d="M140 198v34" stroke="#26313d" strokeWidth="22" strokeLinecap="round"/>
    <path d="M56 235c4-13 23-16 40-4l-2 13H58c-6 0-7-5-2-9Z" fill="#fff" stroke="#27313d" strokeWidth="5"/><path d="M128 231c17-12 36-9 40 4 5 4 4 9-2 9h-36l-2-13Z" fill="#fff" stroke="#27313d" strokeWidth="5"/><path d="M63 235h27m42 0h27" stroke="#aeb8c4" strokeWidth="3"/>
    <AvatarOutfit style={config.outfitStyle} color={config.outfitColor}/>
    <path d="M77 151c-18 5-24 23-20 47" fill="none" stroke={config.outfitColor} strokeWidth="19" strokeLinecap="round"/><path d="M57 197c2 12 16 13 20 2" fill="none" stroke={skin} strokeWidth="15" strokeLinecap="round"/>
    <path d="M145 151c18 5 24 23 20 47" fill="none" stroke={config.outfitColor} strokeWidth="19" strokeLinecap="round"/><path d="M165 197c-2 12-16 13-20 2" fill="none" stroke={skin} strokeWidth="15" strokeLinecap="round"/>
    <rect x="101" y="123" width="20" height="23" rx="9" fill={skin}/><ellipse cx="58" cy="103" rx="13" ry="20" fill={skin}/><ellipse cx="164" cy="103" rx="13" ry="20" fill={skin}/>
    <path d={feminine ? "M61 78c6-35 27-51 50-51s45 16 51 51v30c0 33-22 53-51 53s-50-20-50-53V78Z" : "M59 77c7-34 28-50 52-50s46 16 53 50v31c0 33-23 53-53 53s-52-20-52-53V77Z"} fill={skin}/>
    <ellipse cx="85" cy="123" rx="11" ry="6" fill="#ee7f7f" opacity={feminine ? '.25' : '.16'}/><ellipse cx="137" cy="123" rx="11" ry="6" fill="#ee7f7f" opacity={feminine ? '.25' : '.16'}/>
    <path d="M76 91c6-5 14-6 21-2m28 0c7-4 15-3 21 2" fill="none" stroke="#402b24" strokeWidth={feminine ? '3' : '4'} strokeLinecap="round"/>
    <ellipse cx="87" cy="105" rx="10" ry="14" fill="#292725"/><ellipse cx="135" cy="105" rx="10" ry="14" fill="#292725"/><ellipse cx="84" cy="101" rx="3.5" ry="5" fill="#fff"/><ellipse cx="132" cy="101" rx="3.5" ry="5" fill="#fff"/><circle cx="90" cy="110" r="2.5" fill="#8d5b43"/><circle cx="138" cy="110" r="2.5" fill="#8d5b43"/>
    {feminine && <g stroke="#402b24" strokeWidth="2.5" strokeLinecap="round"><path d="m77 96-6-4m8 9-7 1m73-6 6-4m-8 9 7 1"/></g>}
    <path d="M109 113c-2 5 0 8 5 7" fill="none" stroke="#a2604d" strokeWidth="2" strokeLinecap="round"/><path d="M96 131c9 11 23 11 31 0" fill="#fff" stroke="#8f4246" strokeWidth="3" strokeLinecap="round"/>
    <AvatarHair style={config.hairStyle} color={config.hairColor} feminine={feminine}/>
    <AvatarAccessory type={config.accessory} color={config.outfitColor}/>
  </svg></div>;
}

function OptionButton({ selected, label, children, onClick }: { selected: boolean; label: string; children: ReactNode; onClick: () => void }) {
  return <button type="button" className={`avatar-option ${selected ? 'selected' : ''}`} aria-pressed={selected} onClick={onClick}><span className="avatar-option-preview">{children}</span><span>{label}</span>{selected && <i aria-hidden="true">✓</i>}</button>;
}

function ColorRow<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Array<[T, string]>; onChange: (value: T) => void }) {
  return <fieldset className="customizer-row color-option-row"><legend>{label}</legend><div>{options.map(([id, text]) => <button type="button" key={id} className={value === id ? 'selected' : ''} aria-label={`${label}: ${text}`} aria-pressed={value === id} style={{ '--swatch': skinColors[id as AvatarConfig['skinTone']] || id } as CSSProperties} onClick={() => onChange(id)}><span/>{value === id && <i aria-hidden="true">✓</i>}</button>)}</div></fieldset>;
}

export function AvatarCustomizer({ value, onChange }: { value: AvatarConfig; onChange: (value: AvatarConfig) => void }) {
  const [tab, setTab] = useState<'appearance' | 'outfit' | 'accessory'>('appearance');
  const set = <K extends keyof AvatarConfig>(key: K, next: AvatarConfig[K]) => onChange({ ...value, [key]: next });
  return <div className="avatar-customizer chibi-customizer">
    <div className="avatar-preview"><div className="preview-stage"><CrewAvatar config={value} size={204} animated/></div><span>Nhân vật của bạn trong Văn phòng TRED</span></div>
    <div className="customizer-tabs" role="tablist" aria-label="Nhóm tùy chỉnh nhân vật">
      <button type="button" role="tab" aria-selected={tab === 'appearance'} className={tab === 'appearance' ? 'active' : ''} onClick={() => setTab('appearance')}>Ngoại hình</button>
      <button type="button" role="tab" aria-selected={tab === 'outfit'} className={tab === 'outfit' ? 'active' : ''} onClick={() => setTab('outfit')}>Trang phục</button>
      <button type="button" role="tab" aria-selected={tab === 'accessory'} className={tab === 'accessory' ? 'active' : ''} onClick={() => setTab('accessory')}>Phụ kiện</button>
    </div>
    <div className="customizer-panel" role="tabpanel">
      {tab === 'appearance' && <>
        <fieldset className="customizer-row"><legend>Kiểu nhân vật</legend><div className="avatar-option-grid compact">{([['MASCULINE', 'Nam tính'], ['FEMININE', 'Nữ tính']] as const).map(([id, label]) => <OptionButton key={id} label={label} selected={value.gender === id} onClick={() => set('gender', id)}><CrewAvatar config={{...value, gender:id}} size={54}/></OptionButton>)}</div></fieldset>
        <ColorRow label="Màu da" value={value.skinTone} options={skinOptions} onChange={(next) => set('skinTone', next)}/>
        <fieldset className="customizer-row"><legend>Kiểu tóc</legend><div className="avatar-option-grid">{hairOptions.map(([id, label]) => <OptionButton key={id} label={label} selected={value.hairStyle === id} onClick={() => set('hairStyle', id)}><CrewAvatar config={{...value, hairStyle:id}} size={54}/></OptionButton>)}</div></fieldset>
        <ColorRow label="Màu tóc" value={value.hairColor} options={hairColors.map(color => [color, color])} onChange={(next) => set('hairColor', next)}/>
      </>}
      {tab === 'outfit' && <>
        <fieldset className="customizer-row"><legend>Phong cách trang phục</legend><div className="avatar-option-grid outfit-grid">{outfitOptions.map(([id, label]) => <OptionButton key={id} label={label} selected={value.outfitStyle === id} onClick={() => set('outfitStyle', id)}><CrewAvatar config={{...value, outfitStyle:id}} size={58}/></OptionButton>)}</div></fieldset>
        <ColorRow label="Màu trang phục" value={value.outfitColor} options={outfitColors.map(color => [color, color])} onChange={(next) => set('outfitColor', next)}/>
      </>}
      {tab === 'accessory' && <fieldset className="customizer-row"><legend>Chọn phụ kiện</legend><div className="avatar-option-grid outfit-grid">{accessoryOptions.map(([id, label]) => <OptionButton key={id} label={label} selected={value.accessory === id} onClick={() => set('accessory', id)}><CrewAvatar config={{...value, accessory:id}} size={58}/></OptionButton>)}</div></fieldset>}
    </div>
  </div>;
}
