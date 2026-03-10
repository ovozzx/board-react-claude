import React from 'react';

function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 0) return null;

  const maxVisible = 5;
  const currentGroup = Math.floor((page - 1) / maxVisible);
  const startPage = currentGroup * maxVisible + 1;
  const endPage = Math.min(startPage + maxVisible - 1, totalPages);

  const pages = [];
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <div className="pagination">
      <button
        className="page-btn"
        onClick={() => onPageChange(1)}
        disabled={page === 1}
      >
        &laquo;
      </button>
      <button
        className="page-btn"
        onClick={() => onPageChange(Math.max(1, startPage - 1))}
        disabled={page === 1}
      >
        &lsaquo;
      </button>
      {pages.map((p) => (
        <button
          key={p}
          className={`page-btn ${p === page ? 'active' : ''}`}
          onClick={() => onPageChange(p)}
        >
          {p}
        </button>
      ))}
      <button
        className="page-btn"
        onClick={() => onPageChange(Math.min(totalPages, endPage + 1))}
        disabled={page === totalPages}
      >
        &rsaquo;
      </button>
      <button
        className="page-btn"
        onClick={() => onPageChange(totalPages)}
        disabled={page === totalPages}
      >
        &raquo;
      </button>
    </div>
  );
}

export default Pagination;
