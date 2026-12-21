export default function Avatar({ src, name = 'user', size = 'md', ring = false, onClick }) {
  const initials = name?.trim()?.[0]?.toUpperCase() || '?'
  return (
    <span className={`avatar avatar-${size}${ring ? ' avatar-ring' : ''}`} onClick={onClick}>
      {src ? <img src={src} alt={`${name}'s profile`} /> : <span>{initials}</span>}
    </span>
  )
}
