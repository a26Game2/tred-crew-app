import { useEffect, useRef, useState } from 'react';
import { base, request, session } from './api';
import { Alert, Button, Card, Checkbox, ConfigProvider, DatePicker, Empty, Input, Modal, TimePicker, Typography, message } from 'antd';
import viVN from 'antd/locale/vi_VN';
import dayjs from 'dayjs';
import { CameraOutlined } from '@ant-design/icons';

type Guest = { id: string; sequence: number; fullName: string; filename: string; createdAt: string; updatedAt: string; hasPhoto: boolean };
type Config = { operatorId: string; filenamePattern: string; closedAt: string | null };
const vn = (value: string) => new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'medium' }).format(new Date(value));
function GuestPhoto({ eventId, guestId }: { eventId: string; guestId: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => { let active = true; let url = ''; fetch(`${base}/guest-checkin/${eventId}/guests/${guestId}/photo`, { headers: { Authorization: `Bearer ${session()?.accessToken || ''}` } }).then(res => { if (!res.ok) throw new Error(); return res.blob(); }).then(blob => { url = URL.createObjectURL(blob); if (active) setSrc(url); }).catch(() => {}); return () => { active = false; if (url) URL.revokeObjectURL(url); }; }, [eventId, guestId]);
  return src ? <img src={src} alt="Ảnh nhận diện khách" /> : <span>Không có ảnh</span>;
}
function FrontCamera({ onCapture }: { onCapture: (photo: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    let stream: MediaStream | undefined;
    if (!navigator.mediaDevices?.getUserMedia) { setError('Trình duyệt này không hỗ trợ camera.'); return; }
    void navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { exact: 'user' }, width: { ideal: 1280 }, height: { ideal: 1280 } } })
      .then(async result => {
        if (!active) { result.getTracks().forEach(track => track.stop()); return; }
        stream = result;
        if (videoRef.current) { videoRef.current.srcObject = result; await videoRef.current.play(); setReady(true); }
      })
      .catch(() => { if (active) setError('Không mở được camera trước. Kiểm tra quyền camera trên điện thoại.'); });
    return () => { active = false; stream?.getTracks().forEach(track => track.stop()); };
  }, []);
  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale); canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext('2d');
    if (!context) { setError('Không chụp được ảnh. Vui lòng thử lại.'); return; }
    context.translate(canvas.width, 0); context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL('image/jpeg', 0.82);
    if (image.length > 8_000_000) { setError('Ảnh quá lớn. Vui lòng thử lại.'); return; }
    onCapture(image);
  };
  return <div className="guest-camera-panel"><video ref={videoRef} autoPlay muted playsInline aria-label="Camera trước" />{error && <Alert type="error" message={error} showIcon />}<Button type="primary" size="large" block disabled={!ready} onClick={capture}>Chụp ảnh</Button></div>;
}
export function GuestCheckin({ eventId, eventName, eventStartAt, onClose, embedded = false, view }: { eventId: string; eventName: string; eventStartAt: string; onClose: () => void; embedded?: boolean; view: 'checkin' | 'gallery' }) {
  const [config, setConfig] = useState<Config | null>(null);
  const [canEdit, setCanEdit] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [rows, setRows] = useState<Guest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [day, setDay] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const eventDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(eventStartAt));
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState('');
  const [consent, setConsent] = useState(false);
  const [selected, setSelected] = useState<Guest | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [requestId, setRequestId] = useState(crypto.randomUUID());
  const load = async (nextPage = page) => { const params = new URLSearchParams({ page: String(nextPage), pageSize: '50' }); if (search) params.set('search', search); if (day) { params.set('from', new Date(`${day}T${from || '00:00'}:00+07:00`).toISOString()); params.set('to', new Date(`${day}T${to || '23:59'}:59.999+07:00`).toISOString()); } const result = await request<{ rows: Guest[]; total: number }>(`/guest-checkin/${eventId}/guests?${params}`); setRows(result.rows); setTotal(result.total); };
  useEffect(() => { request<{ config: Config | null; canEdit: boolean }>(`/guest-checkin/${eventId}`).then(result => { setConfig(result.config); setCanEdit(result.canEdit); }).catch(e => setError(e.message)); }, [eventId]);
  useEffect(() => { if (view !== 'gallery') return; load().catch(e => setError(e.message)); const timer = setInterval(() => load().catch(() => {}), 15000); return () => clearInterval(timer); }, [eventId, view, page, search, day, from, to]);
  const save = async () => { if (!name.trim() || busy) return; setBusy(true); setError(''); try { const guest = await request<Guest>(`/guest-checkin/${eventId}/guests`, { method: 'POST', body: { requestId, fullName: name.trim(), ...(consent && photo ? { photo } : {}) } }); setName(''); setPhoto(''); setConsent(false); setRequestId(crypto.randomUUID()); setConfirmOpen(false); message.success({ content: `Đã lưu khách #${guest.sequence} · ${guest.filename}`, duration: 4 }); } catch (e) { setError(e instanceof Error ? e.message : 'Không lưu được khách.'); setConfirmOpen(false); } finally { setBusy(false); } };
  return <ConfigProvider locale={viVN} theme={{ token: { colorPrimary: '#3476ed', borderRadius: 10, fontFamily: 'Be Vietnam Pro, sans-serif' } }}><div className={embedded ? 'guest-inline' : 'overlay'} onClick={embedded ? undefined : onClose}>
    <section className={embedded ? 'guest-panel' : 'sheet guest-sheet'} role={embedded ? undefined : 'dialog'} aria-modal={embedded ? undefined : true} onClick={e => e.stopPropagation()}>
      {!embedded && <div className="sheet-head"><div><div className="eyebrow">KHÁCH SỰ KIỆN</div><h2>{eventName}</h2></div><button className="close" onClick={onClose} aria-label="Đóng">×</button></div>}
      {error && <Alert type="error" showIcon message={error} closable onClose={() => setError('')} />}
      {view === 'checkin' && config?.closedAt && <Alert type="info" message="Check-in đã đóng. Gallery vẫn xem được." />}
      {view === 'checkin' && canEdit && !config?.closedAt && <div className="guest-checkin-view">
        <Typography.Title level={5}>Check-in khách mới</Typography.Title>
        <label className="guest-field">Họ tên bằng tiếng Anh<Input size="large" value={name} onChange={e => setName(e.target.value)} autoComplete="off" placeholder="Guest name" autoFocus /></label>
        <Checkbox checked={consent} onChange={e => { setConsent(e.target.checked); if (!e.target.checked) setPhoto(''); }}>Khách đồng ý chụp ảnh nhận diện</Checkbox>
        {consent && <Button className="guest-photo-action" block icon={<CameraOutlined />} onClick={() => setCameraOpen(true)}>{photo ? 'Chụp lại' : 'Chụp ảnh'}</Button>}
        {photo && <img className="guest-preview" src={photo} alt="Ảnh khách vừa chụp" />}
        <Button type="primary" size="large" block disabled={!name.trim()} onClick={() => setConfirmOpen(true)}>Xem lại và lưu khách</Button>
      </div>}
      {view === 'gallery' && <div className="guest-gallery-view">
        <Typography.Title level={5}>Gallery khách · {total}</Typography.Title><small className="guest-time-note">Mới cập nhật trước · 50 khách mỗi trang</small>
        {!config && <Alert type="info" message="Sự kiện chưa được admin cấu hình người check-in." />}
        <Input.Search size="large" placeholder="Tìm tên hoặc tên file" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} allowClear />
        <DatePicker className="guest-date-picker" aria-label="Ngày check-in" placeholder="Chọn ngày" format="DD/MM/YYYY" value={day ? dayjs(day) : null} onChange={value => { setDay(value?.format('YYYY-MM-DD') || ''); setFrom(''); setTo(''); setPage(1); }} allowClear />
        <Button type="link" size="small" onClick={() => { setDay(eventDay); setFrom(''); setTo(''); setPage(1); }}>Ngày sự kiện</Button>
        <TimePicker.RangePicker className="guest-time-range" aria-label="Khoảng giờ check-in" format="HH:mm" placeholder={['Từ giờ', 'Đến giờ']} value={[from ? dayjs(`2000-01-01T${from}`) : null, to ? dayjs(`2000-01-01T${to}`) : null]} onChange={(_values, times) => { setFrom(times[0]); setTo(times[1]); setPage(1); }} disabled={!day} allowClear />
        <small className="guest-time-note">Chọn ngày trước, rồi lọc giờ nếu cần · giờ Việt Nam</small>
        {(from || to) && <Button type="link" onClick={() => { setFrom(''); setTo(''); }}>Xóa lọc giờ</Button>}
        {rows.length ? <div className="guest-grid">{rows.map(row => <Card key={row.id} hoverable size="small" className="guest-card" onClick={() => setSelected(row)}><span className="guest-number">#{row.sequence}</span><div className="guest-thumb">{row.hasPhoto ? <GuestPhoto eventId={eventId} guestId={row.id} /> : <span>Không có ảnh</span>}</div><strong>{row.fullName}</strong><small>{vn(row.updatedAt)}</small></Card>)}</div> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có khách phù hợp" />}
        <div className="guest-pager"><Button disabled={page <= 1} onClick={() => setPage(page - 1)}>Trước</Button><span>Trang {page}</span><Button disabled={page * 50 >= total} onClick={() => setPage(page + 1)}>Tiếp</Button></div>
      </div>}
      <Modal title="Xác nhận check-in" open={confirmOpen} onCancel={() => setConfirmOpen(false)} onOk={() => void save()} confirmLoading={busy} okText="Lưu khách" cancelText="Sửa lại"><p>Họ tên: <strong>{name.trim()}</strong></p><p>Ảnh: {consent && photo ? 'Có ảnh nhận diện' : 'Không chụp ảnh'}</p></Modal>
      <Modal title="Chụp ảnh" open={cameraOpen} onCancel={() => setCameraOpen(false)} footer={null} destroyOnHidden><FrontCamera onCapture={image => { setPhoto(image); setCameraOpen(false); setError(''); }} /></Modal>
      <Modal title={selected ? `Khách #${selected.sequence}` : ''} open={!!selected} onCancel={() => setSelected(null)} footer={null}>{selected && <><div className="guest-detail-photo">{selected.hasPhoto && <GuestPhoto eventId={eventId} guestId={selected.id} />}</div><p><strong>Họ tên:</strong> {selected.fullName}</p><p><strong>Tên file:</strong> {selected.filename} <Button size="small" onClick={() => void navigator.clipboard.writeText(selected.filename)}>Copy</Button></p><p><strong>Check-in:</strong> {vn(selected.createdAt)}</p>{canEdit && <Button onClick={async () => { const fullName = prompt('Sửa tên khách', selected.fullName)?.trim(); if (!fullName) return; try { const updated = await request<Guest>(`/guest-checkin/${eventId}/guests/${selected.id}`, { method: 'PATCH', body: { fullName } }); setSelected(updated); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'Không sửa được khách.'); } }}>Sửa tên khách</Button>}</>}</Modal>
    </section>
  </div></ConfigProvider>;
}
