import { Icon } from './Icons';

export default function Empty({ icon = 'yarn', title, children, style }) {
  return (
    <div className="empty" style={style}>
      <span className="big"><Icon name={icon} size={44} strokeWidth={1.2} /></span>
      <h3>{title}</h3>
      {children ? <p>{children}</p> : null}
    </div>
  );
}