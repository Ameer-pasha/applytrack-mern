import React from 'react';

export default function StatusBadge({ status }) {
  const styles = { Applied: 'blue', Assessment: 'amber', Interview: 'violet', Offer: 'green', Rejected: 'rose' };
  return <span className={`status-badge ${styles[status] || 'neutral'}`}><i />{status}</span>;
}
