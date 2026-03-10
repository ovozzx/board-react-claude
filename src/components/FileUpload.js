import React from 'react';

function FileUpload({ files, onChange }) {
  const handleAdd = () => {
    onChange([...files, null]);
  };

  const handleRemove = (index) => {
    const updated = files.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleFileChange = (index, e) => {
    const updated = [...files];
    updated[index] = e.target.files[0] || null;
    onChange(updated);
  };

  return (
    <div className="file-upload">
      <label className="form-label">첨부파일</label>
      {files.map((file, index) => (
        <div key={index} className="file-row">
          <input
            type="file"
            onChange={(e) => handleFileChange(index, e)}
            className="file-input"
          />
          <button
            type="button"
            className="btn btn-remove"
            onClick={() => handleRemove(index)}
          >
            X
          </button>
        </div>
      ))}
      <button type="button" className="btn btn-add-file" onClick={handleAdd}>
        + 파일 추가
      </button>
    </div>
  );
}

export default FileUpload;
