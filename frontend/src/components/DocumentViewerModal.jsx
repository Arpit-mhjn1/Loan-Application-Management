import { useEffect, useState } from 'react';
import { Download, ExternalLink, FileText, UploadCloud, X } from 'lucide-react';
import { ActionButton, StatusBadge, Surface } from './Polymorphic';
import { attachLoanDocument, getDocumentUrl } from '../utils/api';
import { validateDocumentFile } from '../utils/finance';

/**
 * Frosted Cream Glass modal to preview or download uploaded PDF/JPG documents
 * across PENDING, APPROVED, and REJECTED loan applications.
 */
export default function DocumentViewerModal({
  isOpen,
  onClose,
  application,
  docType,
  filename,
  onDocumentUpdated,
}) {
  const [activeFilename, setActiveFilename] = useState(filename || '');
  const [blobUrl, setBlobUrl] = useState('');
  const [mimeType, setMimeType] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setActiveFilename(filename || '');
  }, [filename, application?.id, docType]);

  useEffect(() => {
    if (!isOpen || !activeFilename) {
      setBlobUrl('');
      setErrorMsg('');
      return undefined;
    }

    let revoked = false;
    let currentUrl = '';
    setLoading(true);
    setErrorMsg('');

    fetch(getDocumentUrl(activeFilename))
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(
            body.error ||
              'File bytes are not stored on the server for this earlier entry yet.'
          );
        }
        const blob = await res.blob();
        if (revoked) return;
        currentUrl = URL.createObjectURL(blob);
        setMimeType(blob.type || (activeFilename.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'));
        setBlobUrl(currentUrl);
      })
      .catch((err) => {
        if (!revoked) {
          setBlobUrl('');
          setErrorMsg(err.message);
        }
      })
      .finally(() => {
        if (!revoked) setLoading(false);
      });

    return () => {
      revoked = true;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [isOpen, activeFilename]);

  if (!isOpen || !application) return null;

  const docLabel = docType === 'income' ? 'Income Proof' : 'ID Proof';
  const directUrl = getDocumentUrl(activeFilename);
  const isPdf = mimeType.includes('pdf') || activeFilename.toLowerCase().endsWith('.pdf');

  const handleAttachMissingFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateDocumentFile(file);
    if (!check.valid) {
      setErrorMsg(check.message);
      e.target.value = '';
      return;
    }
    setUploading(true);
    setErrorMsg('');
    try {
      const res = await attachLoanDocument(application.id, docType, file);
      setActiveFilename(res.storedName);
      if (onDocumentUpdated) onDocumentUpdated();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={`${docLabel} Viewer`}>
      <Surface variant="glass" className="modal-panel">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 16,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={20} color="var(--crimson-primary)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.08rem' }}>
                {docLabel} · {application.fullName} (#{application.id})
              </div>
              <div className="font-mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {activeFilename || 'No document attached'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <StatusBadge status={application.status} />
            <ActionButton variant="ghost" size="sm" onClick={onClose} aria-label="Close document viewer">
              <X size={16} />
              Close
            </ActionButton>
          </div>
        </div>

        <Surface
          variant="recessed"
          style={{
            borderRadius: 16,
            padding: 16,
            minHeight: 360,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {loading ? (
            <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Loading document preview...</span>
          ) : blobUrl ? (
            isPdf ? (
              <iframe
                src={blobUrl}
                title={docLabel}
                style={{ width: '100%', height: 440, border: 'none', borderRadius: 10 }}
              />
            ) : (
              <img
                src={blobUrl}
                alt={`${docLabel} for ${application.fullName}`}
                style={{ maxWidth: '100%', maxHeight: 440, borderRadius: 12, objectFit: 'contain' }}
              />
            )
          ) : (
            <div style={{ textAlign: 'center', maxWidth: 460, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
              <div style={{ fontWeight: 700, color: 'var(--crimson-primary)' }}>
                {errorMsg || 'Document preview unavailable.'}
              </div>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                If this loan was submitted before server file storage was enabled, you can upload or
                re-attach the {docLabel.toLowerCase()} file below so it remains permanently viewable.
              </p>
              <label className="poly-btn poly-btn--cobalt poly-btn--sm" style={{ cursor: 'pointer' }}>
                <UploadCloud size={15} />
                {uploading ? 'Uploading...' : `Upload ${docLabel} (PDF/JPG < 2MB)`}
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg"
                  onChange={handleAttachMissingFile}
                  disabled={uploading}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          )}
        </Surface>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginTop: 16,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Documents remain accessible for audit across Pending, Approved, and Rejected loans.
          </span>

          {blobUrl && (
            <div style={{ display: 'flex', gap: 10 }}>
              <ActionButton
                as="a"
                href={directUrl}
                target="_blank"
                rel="noreferrer"
                variant="cream"
                size="sm"
              >
                <ExternalLink size={15} />
                Open in Tab
              </ActionButton>
              <ActionButton
                as="a"
                href={blobUrl}
                download={activeFilename || `${docType}-proof`}
                variant="crimson"
                size="sm"
              >
                <Download size={15} />
                Download
              </ActionButton>
            </div>
          )}
        </div>
      </Surface>
    </div>
  );
}
