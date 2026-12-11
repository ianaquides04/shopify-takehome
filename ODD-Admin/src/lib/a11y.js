export const tabPanelProps = (idBase, id) => ({
  role: 'tabpanel',
  id: `${idBase}-panel-${id}`,
  'aria-labelledby': `${idBase}-tab-${id}`,
  tabIndex: 0,
});
