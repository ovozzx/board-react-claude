import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBoard, updateBoard, downloadAttachment } from '../api/boardApi';
import FileUpload from '../components/FileUpload';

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

function BoardEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    createUser: '',
    password: '',
    title: '',
    content: '',
  });
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [deleteAttachmentIds, setDeleteAttachmentIds] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchBoard = async () => {
      setLoading(true);
      try {
        const res = await getBoard(id);
        const data = res.data.data;
        setBoard(data);
        setForm({
          createUser: data.createUser || '',
          password: '',
          title: data.title || '',
          content: data.content || '',
        });
        setExistingAttachments(data.attachments || []);
      } catch (err) {
        alert('게시글을 불러올 수 없습니다.');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchBoard();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDeleteAttachment = (attachmentId) => {
    setDeleteAttachmentIds((prev) => [...prev, attachmentId]);
    setExistingAttachments((prev) =>
      prev.filter((att) => att.attachmentId !== attachmentId)
    );
  };

  const validate = () => {
    if (!form.createUser.trim()) {
      alert('작성자를 입력해주세요.');
      return false;
    }
    if (form.createUser.trim().length > 5) {
      alert('작성자는 5자 이내로 입력해주세요.');
      return false;
    }
    if (!form.password) {
      alert('비밀번호를 입력해주세요.');
      return false;
    }
    if (!form.title.trim()) {
      alert('제목을 입력해주세요.');
      return false;
    }
    if (form.title.trim().length > 100) {
      alert('제목은 100자 이내로 입력해주세요.');
      return false;
    }
    if (!form.content.trim()) {
      alert('내용을 입력해주세요.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title.trim());
      formData.append('content', form.content.trim());
      formData.append('createUser', form.createUser.trim());
      formData.append('password', form.password);

      deleteAttachmentIds.forEach((attId) => {
        formData.append('deleteAttachmentIds', attId);
      });

      newFiles.forEach((file) => {
        if (file) {
          formData.append('files', file);
        }
      });

      await updateBoard(id, formData);
      alert('게시글이 수정되었습니다.');
      navigate(`/boards/${id}`);
    } catch (err) {
      const msg = err.response?.data?.message || '게시글 수정에 실패했습니다.';
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="loading-text">로딩 중...</p>;
  if (!board) return null;

  return (
    <div className="board-edit-page">
      <h2>게시글 수정</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">카테고리</label>
          <input
            type="text"
            value={board.categoryName || ''}
            className="form-input"
            readOnly
            disabled
          />
        </div>

        <div className="form-group">
          <label className="form-label">등록일</label>
          <input
            type="text"
            value={formatDate(board.createDate)}
            className="form-input"
            readOnly
            disabled
          />
        </div>

        <div className="form-group">
          <label className="form-label">수정일</label>
          <input
            type="text"
            value={board.modifyDate ? formatDate(board.modifyDate) : '-'}
            className="form-input"
            readOnly
            disabled
          />
        </div>

        <div className="form-group">
          <label className="form-label">작성자 <span className="required">*</span></label>
          <input
            type="text"
            name="createUser"
            value={form.createUser}
            onChange={handleChange}
            maxLength={5}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">비밀번호 <span className="required">*</span></label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            maxLength={16}
            className="form-input"
            placeholder="비밀번호를 입력해주세요"
          />
        </div>

        <div className="form-group">
          <label className="form-label">제목 <span className="required">*</span></label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={100}
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">내용 <span className="required">*</span></label>
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            className="form-textarea"
            rows={10}
          />
        </div>

        {existingAttachments.length > 0 && (
          <div className="form-group">
            <label className="form-label">기존 첨부파일</label>
            <ul className="existing-files">
              {existingAttachments.map((att) => (
                <li key={att.attachmentId} className="existing-file-item">
                  <a href={downloadAttachment(att.attachmentId)} download>
                    {att.originalName}
                  </a>
                  <button
                    type="button"
                    className="btn btn-remove"
                    onClick={() => handleDeleteAttachment(att.attachmentId)}
                  >
                    X
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <FileUpload files={newFiles} onChange={setNewFiles} />

        <div className="form-buttons">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(-1)}
          >
            취소
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            저장
          </button>
        </div>
      </form>
    </div>
  );
}

export default BoardEdit;
