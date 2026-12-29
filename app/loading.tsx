export default function Loading() {
  return (
    <div className="route-loading" role="status" aria-label="Loading page">
      <div className="route-loading-dots" aria-hidden="true">
        <span /><span /><span />
      </div>
      <p className="route-loading-label">PLEASE WAIT</p>
    </div>
  );
}
