import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

export const getBoards = (params) => {
  return api.get('/boards', { params });
};

export const getBoard = (id) => {
  return api.get(`/boards/${id}`);
};

export const createBoard = (formData) => {
  return api.post('/boards', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const updateBoard = (id, formData) => {
  return api.put(`/boards/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const deleteBoard = (id, password) => {
  return api.post(`/boards/${id}/delete`, { password });
};

export const getCategories = () => {
  return api.get('/categories');
};

export const downloadAttachment = (id) => {
  return `${api.defaults.baseURL}/attachments/${id}/download`;
};

export const getReplies = (boardId) => {
  return api.get(`/boards/${boardId}/replies`);
};

export const createReply = ({ boardId, parentReplyId, createUser, content }) => {
  return api.post('/replies', { boardId, parentReplyId, createUser, content });
};

export default api;
