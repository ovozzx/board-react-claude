import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBoard, deleteBoard, downloadAttachment } from '../api/boardApi';
import DeleteModal from '../components/DeleteModal';
import CommentSection from '../components/CommentSection';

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

function BoardDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    const fetchBoard = async () => {
      setLoading(true);
      try {
        const res = await getBoard(id);
        setBoard(res.data.data);
      } catch (err) {
        alert('게시글을 불러올 수 없습니다.');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchBoard();
  }, [id, navigate]);

  const handleDelete = async (password) => {
    try {
      await deleteBoard(id, password);
      alert('게시글이 삭제되었습니다.');
      navigate('/');
    } catch (err) {
      const msg =
        err.response?.data?.message || '삭제에 실패했습니다. 비밀번호를 확인해주세요.';
      alert(msg);
    }
  };

  if (loading) return <p className="loading-text">로딩 중...</p>;
  if (!board) return null;

  return (
    <div className="board-detail-page">
      <h2>게시글 상세</h2>

      <table className="detail-table">
        <tbody>
          <tr>
            <th>카테고리</th>
            <td>{board.categoryName}</td>
          </tr>
          <tr>
            <th>제목</th>
            <td>{board.title}</td>
          </tr>
          <tr>
            <th>작성자</th>
            <td>{board.createUser}</td>
          </tr>
          <tr>
            <th>등록일</th>
            <td>{formatDate(board.createDate)}</td>
          </tr>
          <tr>
            <th>수정일</th>
            <td>{board.modifyDate ? formatDate(board.modifyDate) : '-'}</td>
          </tr>
          <tr>
            <th>조회수</th>
            <td>{board.viewCount}</td>
          </tr>
          <tr>
            <th>내용</th>
            <td className="content-cell">
              <pre className="board-content">{board.content}</pre>
            </td>
          </tr>
        </tbody>
      </table>

      {board.attachments && board.attachments.length > 0 && (
        <div className="attachments-section">
          <h3>첨부파일</h3>
          <ul className="attachment-list">
            {board.attachments.map((att) => (
              <li key={att.attachmentId}>
                <a
                  href={downloadAttachment(att.attachmentId)}
                  download
                  className="attachment-link"
                >
                  {att.originalName}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="detail-buttons">
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          목록
        </button>
        <button
          className="btn btn-primary"
          onClick={() => navigate(`/boards/${id}/edit`)}
        >
          수정
        </button>
        <button className="btn btn-danger" onClick={() => setShowDeleteModal(true)}>
          삭제
        </button>
      </div>

      <CommentSection boardId={parseInt(id)} />

      {showDeleteModal && (
        <DeleteModal
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
}

export default BoardDetail;
