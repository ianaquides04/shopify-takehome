export const DROP_STATUSES = ['draft', 'scheduled', 'active', 'completed'];

export const STATUS_META = {
  draft: { label: 'Draft', hint: 'Still being planned. Not on the calendar.' },
  scheduled: { label: 'Scheduled', hint: 'Has a start date and is waiting to go live.' },
  active: { label: 'Active', hint: 'Live now.' },
  completed: { label: 'Completed', hint: 'Finished. Kept for reference.' },
};

export const REC_TYPES = {
  low_inventory: { label: 'Low inventory', action: 'Review stock' },
  upcoming_drop: { label: 'Upcoming drop', action: 'Open drop' },
  needs_attention: { label: 'Needs attention', action: 'Edit drop' },
  product_organization: { label: 'Product organization', action: 'Assign products' },
  inventory_concern: { label: 'Inventory concern', action: 'Review stock' },
};

export const ACTION_META = {
  drop_created: { label: 'Drop created', icon: 'plus' },
  drop_updated: { label: 'Drop updated', icon: 'edit' },
  drop_deleted: { label: 'Drop deleted', icon: 'trash' },
  status_changed: { label: 'Status changed', icon: 'flag' },
  product_assigned: { label: 'Product assigned', icon: 'tag' },
  product_removed: { label: 'Product removed', icon: 'minus' },
  product_featured: { label: 'Featured changed', icon: 'star' },
};

export const DEFAULT_SETTINGS = {
  lowStockThreshold: 10,
  grain: true,
  reduceMotion: false,
  compact: false,
};
