/* Both React clients use the booking list's actual width inside the Hub canvas. */
window.HubBookingLayout = (() => {
  function useBookingList(React) {
    const listRef = React.useRef(null);
    const [compact, setCompact] = React.useState(false);
    React.useLayoutEffect(() => {
      const list = listRef.current;
      if (!list) return;
      const update = width => setCompact(width <= 640);
      update(list.getBoundingClientRect().width);
      const observer = new ResizeObserver(([entry]) => update(entry.contentRect.width));
      observer.observe(list);
      return () => observer.disconnect();
    }, []);
    return {listRef, compact};
  }

  function actionPair(React, compact, secondary, primary) {
    const first = React.cloneElement(primary, {key:'primary'});
    const second = React.cloneElement(secondary, {key:'secondary'});
    return compact ? [first, second] : [second, first];
  }

  // The archived client keeps its original elements and handlers. Adapt their React
  // tree before reconciliation so pointer, keyboard and reading order stay together.
  function archivedCard(React, compact, record, mentor, card) {
    const sections = [...card.props.children];
    const indexOf = name => sections.findIndex(section => section?.props?.className === name);
    const identityIndex = indexOf('booking-identity'), actionsIndex = indexOf('booking-actions');
    const identity = sections[identityIndex], footer = sections[actionsIndex];
    const [avatar, name, status] = identity.props.children;
    const [contact, actions] = footer.props.children;
    const nameOnly = React.cloneElement(name, {}, name.props.children[0]);
    const history = record.tab === 'history';
    const historyAction = history && status.props.children?.type === 'button' ? status.props.children : null;
    const reviewed = historyAction && !mentor && record.feedback?.rating > 0;
    const statusRow = historyAction ? React.cloneElement(status, {}, reviewed
      ? React.createElement('span', {className:'status-badge p2-reviewed'}, '已評價')
      : null) : status;
    sections[identityIndex] = React.cloneElement(identity, {}, avatar, nameOnly, compact && !history && contact, statusRow);

    if (compact && history) {
      const timeIndex = indexOf('booking-time'), time = sections[timeIndex];
      sections[timeIndex] = React.cloneElement(time, {}, ...time.props.children, contact);
    }
    const operation = actions.props.children;
    const buttons = compact && operation?.type === React.Fragment
      ? actionPair(React, true, ...operation.props.children)
      : historyAction || operation;
    sections[actionsIndex] = React.cloneElement(footer, {}, !compact && contact, React.cloneElement(actions, {}, buttons));
    return React.cloneElement(card, {}, ...sections);
  }

  return {useBookingList, actionPair, archivedCard};
})();
