export default function SectionHeader({
  eyebrow = '',
  title,
  description = '',
  align = 'left',
  id = '',
}) {
  return (
    <div className={`section-header ${align === 'center' ? 'center' : ''}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id || undefined}>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
