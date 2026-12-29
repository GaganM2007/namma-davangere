import { useEffect, useState } from 'react';
import { ImagePlus, Save, X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { ADMIN_AREAS, ADMIN_CATEGORIES } from '../../lib/translations';

function buildInitialForm(editingEvent) {
  if (!editingEvent) {
    return {
      title: '',
      category: 'Events',
      description: '',
      event_date: '',
      event_time: '',
      venue: '',
      area: 'Davangere City',
      contact_number: '',
      entry_type: 'free',
      entry_fee: '0',
      extra_info: '',
      is_published: true,
      is_featured: false,
    };
  }
  const feeNum = Number(editingEvent.entry_fee ?? 0);
  return {
    title: editingEvent.title || '',
    category: editingEvent.category || 'Events',
    description: editingEvent.description || '',
    event_date: editingEvent.event_date || '',
    event_time: editingEvent.event_time || '',
    venue: editingEvent.venue || '',
    area: editingEvent.area || 'Davangere City',
    contact_number: editingEvent.contact_number || '',
    entry_type: feeNum > 0 ? 'paid' : 'free',
    entry_fee: String(feeNum),
    extra_info: editingEvent.extra_info || '',
    is_published: Boolean(editingEvent.is_published),
    is_featured: Boolean(editingEvent.is_featured),
  };
}

export default function EventFormModal({ editingEvent, onClose, onSaved }) {
  const [form, setForm] = useState(() => buildInitialForm(editingEvent));
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(() => editingEvent?.image_url || '');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrors((prev) => ({ ...prev, image: 'Please select a valid image file (JPG, PNG, WebP).' }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: 'Image size must be under 5 MB.' }));
      return;
    }

    setErrors((prev) => ({ ...prev, image: undefined }));
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const validate = () => {
    const nextErrors = {};
    if (form.title.trim().length < 3) nextErrors.title = 'Title must be at least 3 characters.';
    if (form.description.trim().length < 10)
      nextErrors.description = 'Description must be at least 10 characters.';
    if (!form.event_date) nextErrors.event_date = 'Please select an event date.';
    if (!form.event_time.trim()) nextErrors.event_time = 'Please enter event time or showtimes.';
    if (form.venue.trim().length < 2) nextErrors.venue = 'Please enter the venue name.';

    const digits = form.contact_number.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
      nextErrors.contact_number = 'Enter a valid phone number (8 to 15 digits).';
    }

    if (form.entry_type === 'paid') {
      const fee = Number(form.entry_fee);
      if (Number.isNaN(fee) || fee <= 0) {
        nextErrors.entry_fee = 'Enter a valid ticket price greater than 0.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSubmitError('');
    if (!validate()) return;
    if (!supabase) {
      setSubmitError('Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
      return;
    }

    setSaving(true);
    let newlyUploadedPath = null;
    let saved = false;

    try {
      let imageUrl = editingEvent?.image_url || null;
      let imagePath = editingEvent?.image_path || null;

      if (imageFile) {
        const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[
          imageFile.type
        ];
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const storagePath = `posters/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('event-images')
          .upload(storagePath, imageFile, { upsert: false });

        if (uploadError) {
          throw new Error(`Image upload failed: ${uploadError.message}`);
        }
        newlyUploadedPath = storagePath;

        const { data: publicUrlData } = supabase.storage
          .from('event-images')
          .getPublicUrl(storagePath);

        imageUrl = publicUrlData.publicUrl;
        imagePath = storagePath;
      }

      const payload = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        image_url: imageUrl,
        image_path: imagePath,
        event_date: form.event_date,
        event_time: form.event_time.trim(),
        venue: form.venue.trim(),
        area: form.area,
        contact_number: form.contact_number.trim(),
        entry_fee: form.entry_type === 'free' ? 0 : Number(form.entry_fee),
        extra_info: form.extra_info.trim() || null,
        is_published: form.is_published,
        is_featured: form.is_featured,
      };

      if (editingEvent) {
        const { error: updateError } = await supabase
          .from('events')
          .update(payload)
          .eq('id', editingEvent.id)
          .select('id')
          .single();

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('events')
          .insert(payload)
          .select('id')
          .single();
        if (insertError) throw insertError;
      }

      saved = true;
      let cleanupWarning = '';
      if (imageFile && editingEvent?.image_path) {
        const { error: cleanupError } = await supabase.storage
          .from('event-images')
          .remove([editingEvent.image_path]);
        if (cleanupError) {
          cleanupWarning = `Listing saved, but the previous image could not be removed: ${cleanupError.message}`;
        }
      }

      await onSaved(cleanupWarning);
      onClose();
    } catch (err) {
      let message = err.message || 'Something went wrong while saving.';
      if (newlyUploadedPath && !saved) {
        const { error: cleanupError } = await supabase.storage
          .from('event-images')
          .remove([newlyUploadedPath]);
        if (cleanupError) {
          message += ` The uploaded image could not be cleaned up: ${cleanupError.message}`;
        }
      }
      setSubmitError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close form">
          <X size={18} />
        </button>

        <div className="modal-content">
          <h2 style={{ margin: '0 0 18px', fontSize: '1.35rem' }}>
            {editingEvent ? 'Edit Event / Listing' : 'Add New Event / Listing'}
          </h2>

          {submitError && <div className="alert-banner error">{submitError}</div>}

          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            <div className="form-group full">
              <label className="form-label" htmlFor="ev-title">
                Title *
              </label>
              <input
                id="ev-title"
                className="form-control"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Sri Durgambika Devi Jatre / Benne Dose Cultural Fest"
              />
              {errors.title && <span className="form-error">{errors.title}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ev-category">
                Category *
              </label>
              <select
                id="ev-category"
                className="form-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {ADMIN_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ev-area">
                Davangere Area / Taluk *
              </label>
              <select
                id="ev-area"
                className="form-control"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
              >
                {ADMIN_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ev-date">
                Date *
              </label>
              <input
                id="ev-date"
                type="date"
                className="form-control"
                value={form.event_date}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
              />
              {errors.event_date && <span className="form-error">{errors.event_date}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ev-time">
                Time / Showtimes *
              </label>
              <input
                id="ev-time"
                className="form-control"
                value={form.event_time}
                onChange={(e) => setForm({ ...form, event_time: e.target.value })}
                placeholder="e.g., 6:00 PM or 10:30 AM, 2:15 PM, 6:30 PM"
              />
              {errors.event_time && <span className="form-error">{errors.event_time}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ev-venue">
                Venue / Theatre / Stadium *
              </label>
              <input
                id="ev-venue"
                className="form-control"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="e.g., Bapuji Auditorium / Geetanjali Theatre"
              />
              {errors.venue && <span className="form-error">{errors.venue}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ev-contact">
                Contact Number *
              </label>
              <input
                id="ev-contact"
                className="form-control"
                value={form.contact_number}
                onChange={(e) => setForm({ ...form, contact_number: e.target.value })}
                placeholder="e.g., +91 98450 12345"
              />
              {errors.contact_number && <span className="form-error">{errors.contact_number}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ev-fee-type">
                Entry Type *
              </label>
              <select
                id="ev-fee-type"
                className="form-control"
                value={form.entry_type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    entry_type: e.target.value,
                    entry_fee: e.target.value === 'free' ? '0' : form.entry_fee,
                  })
                }
              >
                <option value="free">Free Entry</option>
                <option value="paid">Paid Entry (INR)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ev-fee-amount">
                Entry Fee Amount (₹)
              </label>
              <input
                id="ev-fee-amount"
                type="number"
                min="0"
                step="1"
                className="form-control"
                disabled={form.entry_type === 'free'}
                value={form.entry_type === 'free' ? '0' : form.entry_fee}
                onChange={(e) => setForm({ ...form, entry_fee: e.target.value })}
              />
              {errors.entry_fee && <span className="form-error">{errors.entry_fee}</span>}
            </div>

            <div className="form-group full">
              <label className="form-label" htmlFor="ev-extra">
                Optional Highlights (Movie Language/Screen, Teams, or Special Notes)
              </label>
              <input
                id="ev-extra"
                className="form-control"
                value={form.extra_info}
                onChange={(e) => setForm({ ...form, extra_info: e.target.value })}
                placeholder="e.g., Kannada • 2D • Dolby Atmos (Screen 1) or Free Prasada at 1 PM"
              />
            </div>

            <div className="form-group full">
              <label className="form-label" htmlFor="ev-desc">
                Description *
              </label>
              <textarea
                id="ev-desc"
                rows={4}
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe event highlights, schedule, chief guests, or booking details..."
              />
              {errors.description && <span className="form-error">{errors.description}</span>}
            </div>

            <div className="form-group full">
              <span className="form-label">Event Poster / Photo (Supabase Storage)</span>
              <div className="upload-dropzone">
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    style={{ width: 96, height: 68, objectFit: 'cover', borderRadius: 10 }}
                  />
                )}
                <div style={{ flex: 1 }}>
                  <label className="btn-secondary" style={{ display: 'inline-flex' }}>
                    <ImagePlus size={16} />
                    <span>{previewUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)', marginTop: 6 }}>
                    JPG, PNG, or WebP up to 5 MB.
                  </div>
                </div>
              </div>
              {errors.image && <span className="form-error">{errors.image}</span>}
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                />
                <span style={{ fontWeight: 600 }}>Publish immediately (visible to public)</span>
              </label>
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                />
                <span style={{ fontWeight: 600 }}>Feature on Homepage Spotlight</span>
              </label>
            </div>

            <div className="form-group full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={saving}>
                <Save size={16} />
                <span>{saving ? 'Saving...' : editingEvent ? 'Update Listing' : 'Create Listing'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
