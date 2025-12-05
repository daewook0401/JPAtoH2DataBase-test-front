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

  const fetchTeams = (page = 0) => {
    setLoading(true);
    axios
      .get(`${API_BASE_URL}/teams`, {
        params: { page, size: 20 }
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
      .then(() => {
        alert('팀이 생성되었습니다.');
        setFormData({ teamName: '', description: '' });
        setShowForm(false);
        fetchTeams();
      })
      .catch((error) => {
        console.error('팀 생성 실패:', error);
        alert('팀 생성에 실패했습니다.');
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      fetchTeams(newPage);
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
        ) : teams.length === 0 ? (
          <p>팀이 없습니다.</p>
        ) : (
          <div>
            {teams.map(team => (
              <div key={team.id}>
                <h3>{team.teamName}</h3>
                <button onClick={() => handleDeleteTeam(team.id)}>
                  삭제
                </button>
                <p><strong>ID:</strong> {team.id}</p>
                <p><strong>설명:</strong> {team.description || '설명 없음'}</p>
              </div>
            ))}
          </div>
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
