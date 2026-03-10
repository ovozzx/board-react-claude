import React, { useState, useEffect, useCallback } from 'react';
import { getReplies, createReply } from '../api/boardApi';

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

function CommentItem({ reply, depth, boardId, onReplyCreated }) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyUser, setReplyUser] = useState('');
  const [replyContent, setReplyContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const maxDepth = 4;

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!replyUser.trim()) {
      alert('작성자를 입력해주세요.');
      return;
    }
    if (!replyContent.trim()) {
      alert('내용을 입력해주세요.');
      return;
    }
    setSubmitting(true);
    try {
      await createReply({
        boardId,
        parentReplyId: reply.replyId,
        createUser: replyUser.trim(),
        content: replyContent.trim(),
      });
      setReplyUser('');
      setReplyContent('');
      setShowReplyForm(false);
      onReplyCreated();
    } catch (err) {
      alert('댓글 등록에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="comment-item" style={{ paddingLeft: `${depth * 20}px` }}>
      <div className="comment-header">
        <span className="comment-user">{reply.createUser}</span>
        <span className="comment-date">{formatDate(reply.createDate)}</span>
      </div>
      <div className="comment-content">{reply.content}</div>
      {depth < maxDepth && (
        <button
          className="btn-reply-toggle"
          onClick={() => setShowReplyForm(!showReplyForm)}
        >
          {showReplyForm ? '취소' : '답글'}
        </button>
      )}
      {showReplyForm && (
        <form className="reply-form inline-reply-form" onSubmit={handleSubmitReply}>
          <input
            type="text"
            placeholder="작성자"
            value={replyUser}
            onChange={(e) => setReplyUser(e.target.value)}
            maxLength={5}
            className="reply-input"
          />
          <textarea
            placeholder="내용을 입력해주세요."
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            className="reply-textarea"
            rows={2}
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
            등록
          </button>
        </form>
      )}
      {reply.children &&
        reply.children.map((child) => (
          <CommentItem
            key={child.replyId}
            reply={child}
            depth={depth + 1}
            boardId={boardId}
            onReplyCreated={onReplyCreated}
          />
        ))}
    </div>
  );
}

function CommentSection({ boardId }) {
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newUser, setNewUser] = useState('');
  const [newContent, setNewContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReplies = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getReplies(boardId);
      setReplies(res.data.data || []);
    } catch (err) {
      console.error('댓글 로딩 실패', err);
    } finally {
      setLoading(false);
    }
  }, [boardId]);

  useEffect(() => {
    fetchReplies();
  }, [fetchReplies]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newUser.trim()) {
      alert('작성자를 입력해주세요.');
      return;
    }
    if (!newContent.trim()) {
      alert('내용을 입력해주세요.');
      return;
    }
    setSubmitting(true);
    try {
      await createReply({
        boardId,
        parentReplyId: null,
        createUser: newUser.trim(),
        content: newContent.trim(),
      });
      setNewUser('');
      setNewContent('');
      fetchReplies();
    } catch (err) {
      alert('댓글 등록에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="comment-section">
      <h3>댓글</h3>
      {loading ? (
        <p>댓글 로딩 중...</p>
      ) : replies.length === 0 ? (
        <p className="no-comments">댓글이 없습니다.</p>
      ) : (
        <div className="comment-list">
          {replies.map((reply) => (
            <CommentItem
              key={reply.replyId}
              reply={reply}
              depth={0}
              boardId={boardId}
              onReplyCreated={fetchReplies}
            />
          ))}
        </div>
      )}
      <form className="reply-form" onSubmit={handleSubmit}>
        <h4>댓글 작성</h4>
        <input
          type="text"
          placeholder="작성자"
          value={newUser}
          onChange={(e) => setNewUser(e.target.value)}
          maxLength={5}
          className="reply-input"
        />
        <textarea
          placeholder="내용을 입력해주세요."
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          className="reply-textarea"
          rows={3}
        />
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          등록
        </button>
      </form>
    </div>
  );
}

export default CommentSection;
