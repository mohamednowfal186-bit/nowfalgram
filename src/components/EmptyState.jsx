export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      {Icon && <span className="empty-icon"><Icon size={25} strokeWidth={1.6} /></span>}
      <h2>{title}</h2><p>{description}</p>{action}
    </div>
  )
}
