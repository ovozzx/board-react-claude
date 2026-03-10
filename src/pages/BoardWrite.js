import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createBoard, getCategories } from '../api/boardApi';
import FileUpload from '../components/FileUpload';

function BoardWrite() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    categoryId: '',
    createUser: '',
    password: '',
    passwordConfirm: '',
    title: '',
    content: '',
  });
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await getCategories();
        setCategories(res.data.data || []);
      } catch (err) {
        console.error('카테고리 로딩 실패', err);
      }
    };
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!form.categoryId) {
      alert('카테고리를 선택해주세요.');
      return false;
    }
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
    if (form.password.length > 16) {
      alert('비밀번호는 16자 이내로 입력해주세요.');
      return false;
    }
    if (!form.passwordConfirm) {
      alert('비밀번호 확인을 입력해주세요.');
      return false;
    }
    if (form.password !== form.passwordConfirm) {
      alert('비밀번호가 일치하지 않습니다.');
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
      formData.append('categoryId', form.categoryId);
      formData.append('title', form.title.trim());
      formData.append('content', form.content.trim());
      formData.append('createUser', form.createUser.trim());
      formData.append('password', form.password);
      formData.append('passwordConfirm', form.passwordConfirm);

      files.forEach((file) => {
        if (file) {
          formData.append('files', file);
        }
      });

      await createBoard(formData);
      alert('게시글이 등록되었습니다.');
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || '게시글 등록에 실패했습니다.';
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="board-write-page">
      <h2>게시글 작성</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">카테고리 <span className="required">*</span></label>
          <select
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            className="form-select"
          >
            <option value="">선택해주세요</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.categoryName}
              </option>
            ))}
          </select>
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
            placeholder="최대 5자"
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
            placeholder="최대 16자"
          />
        </div>

        <div className="form-group">
          <label className="form-label">비밀번호 확인 <span className="required">*</span></label>
          <input
            type="password"
            name="passwordConfirm"
            value={form.passwordConfirm}
            onChange={handleChange}
            maxLength={16}
            className="form-input"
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
            placeholder="최대 100자"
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
            placeholder="내용을 입력해주세요"
          />
        </div>

        <FileUpload files={files} onChange={setFiles} />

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

export default BoardWrite;
