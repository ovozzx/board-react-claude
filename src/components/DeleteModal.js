import React, { useState } from 'react';

function DeleteModal({ onConfirm, onCancel }) {
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!password.trim()) {
      alert('비밀번호를 입력해주세요.');
      return;
    }
    onConfirm(password);
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>게시글 삭제</h3>
        <p>삭제하려면 비밀번호를 입력해주세요.</p>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호"
            className="modal-input"
            autoFocus
          />
          <div className="modal-buttons">
            <button type="button" className="btn btn-cancel" onClick={onCancel}>
              취소
            </button>
            <button type="submit" className="btn btn-danger">
              삭제
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default DeleteModal;
