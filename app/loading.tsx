export default function Loading() {
  return (
    <div className="route-loading" role="status" aria-label="Loading page">
      <div className="route-loading-content">
        <div className="route-loading-dots" aria-hidden="true">
          <span /><span /><span />
        </div>
        <p>PLEASE WAIT</p>
      </div>
    </div>
  );
}
