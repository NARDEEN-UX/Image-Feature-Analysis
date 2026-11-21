import { STRINGS } from '../constants/strings'
import { imageUrl } from '../api'
import { Icon } from './Icon'

export function RecentImages({ items, selectedId, onSelect, onDelete, disabled = false }) {
  return (
    <section className="recent" aria-labelledby="recent-heading">
      <h3 id="recent-heading">{STRINGS.recent.heading}</h3>
      {items.length ? (
        <div className="recent-list">
          {items.map((item) => (
            <div
              className={`recent-item ${selectedId === item.image_id ? 'is-selected' : ''}`}
              key={item.image_id}
            >
              <button
                type="button"
                className="recent-open"
                onClick={() => onSelect(item.image_id)}
                disabled={disabled}
                title={item.filename}
              >
                <img src={imageUrl(item.thumbnail_base64)} alt="" />
                <span>{item.filename}</span>
              </button>
              <button
                type="button"
                className="recent-delete"
                onClick={() => onDelete(item.image_id)}
                disabled={disabled}
                aria-label={`${STRINGS.recent.delete}: ${item.filename}`}
                title={STRINGS.recent.delete}
              >
                <Icon name="trash" size={13} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="recent-empty">{STRINGS.recent.empty}</p>
      )}
    </section>
  )
}
