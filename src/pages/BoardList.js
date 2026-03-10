import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getBoards, getCategories } from '../api/boardApi';
import Pagination from '../components/Pagination';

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

function truncate(str, max) {
  if (!str) return '';
  return str.length > max ? str.substring(0, max) + '...' : str;
}

function BoardList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [boards, setBoards] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [keywordType, setKeywordType] = useState(searchParams.get('keywordType') || '');
  const [size, setSize] = useState(parseInt(searchParams.get('size')) || 10);
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await getCategories();
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('카테고리 로딩 실패', err);
    }
  }, []);

  const fetchBoards = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size };
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (categoryId) params.categoryId = categoryId;
      if (keyword) params.keyword = keyword;
      if (keywordType) params.keywordType = keywordType;

      const res = await getBoards(params);
      const data = res.data.data;
      setBoards(data.boards || []);
      setTotalCount(data.totalCount || 0);
      setTotalPages(data.totalPages || 0);

      if (data.categories && data.categories.length > 0 && categories.length === 0) {
        setCategories(data.categories);
      }
    } catch (err) {
      console.error('게시글 로딩 실패', err);
    } finally {
      setLoading(false);
    }
  }, [page, size, startDate, endDate, categoryId, keyword, keywordType, categories.length]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchBoards();
  }, [fetchBoards]);

  const handleSearch = () => {
    setPage(1);
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    if (categoryId) params.categoryId = categoryId;
    if (keyword) params.keyword = keyword;
    if (keywordType) params.keywordType = keywordType;
    params.size = size;
    params.page = 1;
    setSearchParams(params);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    const params = Object.fromEntries(searchParams.entries());
    params.page = newPage;
    params.size = size;
    setSearchParams(params);
  };

  const handleSizeChange = (e) => {
    const newSize = parseInt(e.target.value);
    setSize(newSize);
    setPage(1);
    const params = Object.fromEntries(searchParams.entries());
    params.size = newSize;
    params.page = 1;
    setSearchParams(params);
  };

  return (
    <div className="board-list-page">
      <h2>게시판</h2>

      <div className="search-area">
        <div className="search-row">
          <label>등록일</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <span>~</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div className="search-row">
          <label>카테고리</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">전체</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.categoryName}
              </option>
            ))}
          </select>
        </div>
        <div className="search-row">
          <label>검색</label>
          <select value={keywordType} onChange={(e) => setKeywordType(e.target.value)}>
            <option value="">전체</option>
            <option value="title">제목</option>
            <option value="createUser">작성자</option>
            <option value="content">내용</option>
          </select>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="검색어를 입력하세요"
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <div className="search-row">
          <label>표시 개수</label>
          <select value={size} onChange={handleSizeChange}>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
          <button className="btn btn-primary" onClick={handleSearch}>
            검색
          </button>
        </div>
      </div>

      <div className="list-header">
        <span className="total-count">총 {totalCount}건</span>
        <button className="btn btn-primary" onClick={() => navigate('/boards/write')}>
          등록
        </button>
      </div>

      {loading ? (
        <p className="loading-text">로딩 중...</p>
      ) : (
        <table className="board-table">
          <thead>
            <tr>
              <th>카테고리</th>
              <th>제목</th>
              <th>작성자</th>
              <th>조회수</th>
              <th>등록일</th>
              <th>수정일</th>
            </tr>
          </thead>
          <tbody>
            {boards.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-data">
                  게시글이 없습니다.
                </td>
              </tr>
            ) : (
              boards.map((board) => (
                <tr key={board.boardId}>
                  <td>{board.categoryName}</td>
                  <td
                    className="title-cell"
                    onClick={() => navigate(`/boards/${board.boardId}`)}
                  >
                    {truncate(board.title, 40)}
                    {board.hasAttachment && <span className="attachment-icon"> 📎</span>}
                  </td>
                  <td>{board.createUser}</td>
                  <td>{board.viewCount}</td>
                  <td>{formatDate(board.createDate)}</td>
                  <td>{board.modifyDate ? formatDate(board.modifyDate) : '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
    </div>
  );
}

export default BoardList;
