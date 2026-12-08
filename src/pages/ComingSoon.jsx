export default function ComingSoon({ title, moduleName }) {
  return (
    <div className="card" style={{ padding: 36, textAlign: 'center' }}>
      <span className="status-pill status-pending">{moduleName}</span>
      <h2 style={{ margin: '12px 0 8px' }}>{title}</h2>
      <p style={{ color: '#64748b', fontSize: 14 }}>
        Ready for build in the next sprint. Navigation and shared state are already connected.
      </p>
    </div>
  );
}
