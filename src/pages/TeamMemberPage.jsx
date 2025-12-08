import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost/jpa-to-h2';

const TeamMemberPage = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [formData, setFormData] = useState({ teamId: '', memberId: '', role: '', isTeamLead: false });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({ role: '', isTeamLead: false });
  
  // 검색 관련 상태
  const [searchTeamId, setSearchTeamId] = useState('');
  const [searchIsTeamLead, setSearchIsTeamLead] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  // 초기 로드시 팀과 멤버 목록 조회
  useEffect(() => {
    fetchTeams();
    fetchMembers();
    fetchTeamMembers();
  }, []);

  const fetchTeams = () => {
    axios
      .get(`${API_BASE_URL}/teams`, { params: { page: 0, size: 1000 } })
      .then((response) => {
        const list = Array.isArray(response.data?.data?.content) ? response.data.data.content : [];
        setTeams(list);
      })
      .catch((error) => console.error('팀 조회 실패:', error));
  };

  const fetchMembers = () => {
    axios
      .get(`${API_BASE_URL}/members`, { params: { page: 0, size: 1000 } })
      .then((response) => {
        const list = Array.isArray(response.data?.data?.content) ? response.data.data.content : [];
        setMembers(list);
      })
      .catch((error) => console.error('멤버 조회 실패:', error));
  };

  const fetchTeamMembers = (page = 0) => {
    setLoading(true);
    const params = { page, size: 20 };
    
    // 검색 조건이 있으면 검색 엔드포인트 사용, 없으면 전체 조회
    const hasSearchCondition = searchTeamId || searchIsTeamLead !== '' || searchKeyword;
    const url = hasSearchCondition 
      ? `${API_BASE_URL}/team-members/search`
      : `${API_BASE_URL}/team-members`;
    
    if (searchTeamId) {
      params.teamId = searchTeamId;
    }
    if (searchIsTeamLead !== '') {
      params.isTeamLead = searchIsTeamLead === 'true';
    }
    if (searchKeyword) {
      params.keyword = searchKeyword;
    }

    axios
      .get(url, { params })
      .then((response) => {
        const pageData = response.data?.data;
        const list = Array.isArray(pageData?.content) ? pageData.content : [];
        
        setTeamMembers(list);
        setTotalPages(pageData?.totalPages ?? 0);
        setCurrentPage(page);
        setLoading(false);
      })
      .catch((error) => {
        console.error('팀 멤버 조회 실패:', error);
        alert('팀 멤버 조회에 실패했습니다.');
        setLoading(false);
      });
  };

  const handleSearch = () => {
    setCurrentPage(0);
    fetchTeamMembers(0);
  };

  const handleReset = () => {
    setSearchTeamId('');
    setSearchIsTeamLead('');
    setSearchKeyword('');
    setCurrentPage(0);
    fetchTeamMembers(0);
  };

  return (
    <div>
      <h1>팀 멤버 관리</h1>

      <div>
        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? '취소' : '팀 멤버 추가'}
        </button>
        <button onClick={() => handleReset()}>
          전체 조회
        </button>
      </div>

      {/* 검색 영역 */}
      <div style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '20px', borderRadius: '5px' }}>
        <h3>검색</h3>
        
        <div style={{ marginBottom: '10px' }}>
          <label style={{ marginRight: '10px' }}>팀 선택:</label>
          <select
            value={searchTeamId}
            onChange={(e) => setSearchTeamId(e.target.value)}
            style={{ marginRight: '10px', padding: '5px' }}
          >
            <option value="">전체 팀</option>
            {teams.map(team => (
              <option key={team.id} value={team.id}>{team.teamName}</option>
            ))}
          </select>

          <label style={{ marginRight: '10px', marginLeft: '20px' }}>팀장 여부:</label>
          <select
            value={searchIsTeamLead}
            onChange={(e) => setSearchIsTeamLead(e.target.value)}
            style={{ marginRight: '10px', padding: '5px' }}
          >
            <option value="">전체</option>
            <option value="true">팀장만</option>
            <option value="false">팀원만</option>
          </select>
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label style={{ marginRight: '10px' }}>검색어 (역할/이름/팀명):</label>
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="검색어를 입력하세요"
            style={{ marginRight: '10px', padding: '5px', width: '200px' }}
          />
          <button onClick={handleSearch} style={{ marginRight: '5px' }}>검색</button>
          <button onClick={handleReset}>초기화</button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={(e) => {
          e.preventDefault();
          if (!formData.teamId || !formData.memberId || !formData.role.trim()) {
            alert('모든 필드를 입력해주세요.');
            return;
          }
          
          axios
            .post(`${API_BASE_URL}/team-members`, {
              team: { id: parseInt(formData.teamId) },
              member: { id: parseInt(formData.memberId) },
              role: formData.role,
              isTeamLead: formData.isTeamLead
            })
            .then(() => {
              alert('팀 멤버가 추가되었습니다.');
              setFormData({ teamId: '', memberId: '', role: '', isTeamLead: false });
              setShowForm(false);
              fetchTeamMembers();
            })
            .catch((error) => {
              console.error('팀 멤버 추가 실패:', error);
              alert('팀 멤버 추가에 실패했습니다.');
            });
        }}>
          <div>
            <label>팀:</label>
            <select value={formData.teamId} onChange={(e) => setFormData({...formData, teamId: e.target.value})}>
              <option value="">선택해주세요</option>
              {teams.map(team => (
                <option key={team.id} value={team.id}>{team.teamName}</option>
              ))}
            </select>
          </div>
          <div>
            <label>멤버:</label>
            <select value={formData.memberId} onChange={(e) => setFormData({...formData, memberId: e.target.value})}>
              <option value="">선택해주세요</option>
              {members.map(member => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label>역할:</label>
            <input
              type="text"
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
              placeholder="역할을 입력하세요"
            />
          </div>
          <div>
            <label>
              <input
                type="checkbox"
                checked={formData.isTeamLead}
                onChange={(e) => setFormData({...formData, isTeamLead: e.target.checked})}
              />
              팀장 여부
            </label>
          </div>
          <button type="submit">추가</button>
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
                <th>팀</th>
                <th>멤버</th>
                <th>역할</th>
                <th>팀장</th>
                <th>액션</th>
              </tr>
            </thead>
            <tbody>
              {teamMembers.map(tm => (
                <tr key={tm.id}>
                  <td>{tm.id}</td>
                  <td>{tm.team?.teamName}</td>
                  <td>{tm.member?.name}</td>
                  {editingId === tm.id ? (
                    <>
                      <td>
                        <input
                          type="text"
                          value={editFormData.role}
                          onChange={(e) => setEditFormData({...editFormData, role: e.target.value})}
                        />
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={editFormData.isTeamLead}
                          onChange={(e) => setEditFormData({...editFormData, isTeamLead: e.target.checked})}
                        />
                      </td>
                      <td>
                        <button onClick={() => {
                          axios
                            .put(`${API_BASE_URL}/team-members/${tm.id}`, editFormData)
                            .then(() => {
                              alert('팀 멤버가 업데이트되었습니다.');
                              setEditingId(null);
                              fetchTeamMembers();
                            })
                            .catch((error) => {
                              console.error('업데이트 실패:', error);
                              alert('업데이트에 실패했습니다.');
                            });
                        }}>저장</button>
                        <button onClick={() => setEditingId(null)}>취소</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{tm.role}</td>
                      <td>{tm.isTeamLead ? 'Yes' : 'No'}</td>
                      <td>
                        <button onClick={() => {
                          setEditingId(tm.id);
                          setEditFormData({role: tm.role, isTeamLead: tm.isTeamLead});
                        }}>수정</button>
                        <button onClick={() => {
                          if(window.confirm('삭제하시겠습니까?')) {
                            axios
                              .delete(`${API_BASE_URL}/team-members/${tm.id}`)
                              .then(() => {
                                alert('팀 멤버가 삭제되었습니다.');
                                fetchTeamMembers();
                              })
                              .catch((error) => {
                                console.error('삭제 실패:', error);
                                alert('삭제에 실패했습니다.');
                              });
                          }
                        }}>삭제</button>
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
            onClick={() => fetchTeamMembers(currentPage - 1)}
            disabled={currentPage === 0}
          >
            이전
          </button>
          <span>페이지 {currentPage + 1} / {totalPages}</span>
          <button
            onClick={() => fetchTeamMembers(currentPage + 1)}
            disabled={currentPage >= totalPages - 1}
          >
            다음
          </button>
        </div>
      )}
    </div>
  );
};

export default TeamMemberPage;