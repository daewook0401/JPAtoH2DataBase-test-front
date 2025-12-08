import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost/jpa-to-h2';

const TeamPage = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [formData, setFormData] = useState({ teamName: '', description: '' });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({ teamName: '', description: '' });
  
  // 검색 관련 상태
  const [searchKeyword, setSearchKeyword] = useState('');

  const fetchTeams = (page = 0, keyword = '') => {
    setLoading(true);
    
    axios
      .get(`${API_BASE_URL}/teams/search`, {
        params: { 
          page, 
          size: 20,
          ...(keyword && { keyword })
        }
      })
      .then((response) => {
        const pageData = response.data?.data;
        console.log('pageData:', pageData);
        const list = Array.isArray(pageData?.content) ? pageData.content : [];

        setTeams(list);
        setTotalPages(pageData?.totalPages ?? 0);
        setCurrentPage(page);
        setLoading(false);
      })
      .catch((error) => {
        console.error('팀 조회 실패:', error);
        alert('팀 조회에 실패했습니다.');
        setLoading(false);
      });
  };


  const handleCreateTeam = (e) => {
    e.preventDefault();
    if (!formData.teamName.trim()) {
      alert('팀 이름을 입력해주세요.');
      return;
    }

    axios
      .post(`${API_BASE_URL}/teams`, formData)
      .then((response) => {
        console.log('팀 생성 성공:', response.data);
        alert('팀이 생성되었습니다.');
        setFormData({ teamName: '', description: '' });
        setShowForm(false);
        fetchTeams();
      })
      .catch((error) => {
        console.error('팀 생성 실패:', error.response?.data || error.message);
        alert(`팀 생성에 실패했습니다: ${error.response?.data?.message || error.message}`);
      });
  };

  const handleDeleteTeam = (id) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      axios
        .delete(`${API_BASE_URL}/teams/${id}`)
        .then(() => {
          alert('팀이 삭제되었습니다.');
          fetchTeams();
        })
        .catch((error) => {
          console.error('팀 삭제 실패:', error);
          alert('팀 삭제에 실패했습니다.');
        });
    }
  };

  const handleUpdateTeam = (id, updatedData) => {
    axios
      .put(`${API_BASE_URL}/teams/${id}`, updatedData)
      .then(() => {
        alert('팀 정보가 업데이트되었습니다.');
        setEditingId(null);
        fetchTeams();
      })
      .catch((error) => {
        console.error('팀 정보 업데이트 실패:', error);
        alert('팀 정보 업데이트에 실패했습니다.');
      });
  };

  const startEditing = (team) => {
    setEditingId(team.id);
    setEditFormData({ teamName: team.teamName, description: team.description });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditFormData({ teamName: '', description: '' });
  };

  const saveEditing = (id) => {
    if (!editFormData.teamName.trim()) {
      alert('팀 이름을 입력해주세요.');
      return;
    }
    handleUpdateTeam(id, editFormData);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearch = () => {
    setCurrentPage(0);
    fetchTeams(0, searchKeyword);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      fetchTeams(newPage, searchKeyword);
    }
  };

  return (
    <div>
      <h1>팀 관리</h1>

      <div>
        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? '취소' : '새 팀 추가'}
        </button>
        <button onClick={() => fetchTeams()}>
          팀 조회
        </button>
      </div>

      {/* 검색 영역 */}
      <div style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '20px', borderRadius: '5px' }}>
        <h3>검색</h3>
        
        <div>
          <label>검색어 (ID, 팀이름, 설명):</label>
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="검색어를 입력하세요"
            style={{ marginRight: '10px', padding: '5px', width: '300px' }}
          />
          <button onClick={handleSearch}>검색</button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleCreateTeam}>
          <div>
            <label htmlFor="teamName">팀 이름:</label>
            <input
              id="teamName"
              type="text"
              name="teamName"
              value={formData.teamName}
              onChange={handleInputChange}
              placeholder="팀 이름을 입력하세요"
            />
          </div>
          <div>
            <label htmlFor="description">설명:</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="팀에 대한 설명을 입력하세요"
              rows="3"
            />
          </div>
          <button type="submit">생성</button>
        </form>
      )}

      <div>
        {loading ? (
          <p>로딩 중...</p>
        ) : (
          <table border="1">
            <thead>
              <tr>
                <th>ID</th>
                <th>팀이름</th>
                <th>설명</th>
                <th>액션</th>
              </tr>
            </thead>
            <tbody>
              {teams.map(team => (
                <tr key={team.id}>
                  <td>{team.id}</td>
                  {editingId === team.id ? (
                    <>
                      <td>
                        <input
                          type="text"
                          value={editFormData.teamName}
                          onChange={(e) => setEditFormData({ ...editFormData, teamName: e.target.value })}
                        />
                      </td>
                      <td>
                        <textarea
                          value={editFormData.description}
                          onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                          rows="2"
                        />
                      </td>
                      <td>
                        <button onClick={() => saveEditing(team.id)}>저장</button>
                        <button onClick={cancelEditing}>취소</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{team.teamName}</td>
                      <td>{team.description || '-'}</td>
                      <td>
                        <button onClick={() => startEditing(team)}>수정</button>
                        <button onClick={() => handleDeleteTeam(team.id)}>삭제</button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div>
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 0}
          >
            이전
          </button>
          <span>페이지 {currentPage + 1} / {totalPages}</span>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage >= totalPages - 1}
          >
            다음
          </button>
        </div>
      )}
    </div>
  );
};

export default TeamPage;
