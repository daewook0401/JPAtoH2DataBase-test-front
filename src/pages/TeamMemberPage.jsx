import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost/jpa-to-h2';

const TeamMemberPage = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [dummyCount, setDummyCount] = useState(10);

  const fetchTeamMembers = (page = 0) => {
    setLoading(true);
    axios
      .get(`${API_BASE_URL}/teams/member`, {
        params: { page, size: 20 }
      })
      .then((response) => {
        const pageData = response.data?.data;
        console.log('pageData:', pageData);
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


  const handleCreateDummyTeamMembers = () => {  
    axios
      .post(`${API_BASE_URL}/dummy-team-members/${dummyCount}`)
      .then((response) => {
        console.log(response);
        alert(`${dummyCount}개의 더미 팀 멤버가 생성되었습니다.`);
        fetchTeamMembers();
      })
      .catch((error) => {
        console.error('더미 팀 멤버 생성 실패:', error);
        alert('더미 팀 멤버 생성에 실패했습니다.');
      });
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      fetchTeamMembers(newPage);
    }
  };

  return (
    <div>
      <h1>팀 멤버 관리</h1>

      <div>
        <button onClick={() => fetchTeamMembers()}>
          팀 멤버 조회
        </button>
        <input
          type="number"
          min="1"
          value={dummyCount}
          onChange={(e) => setDummyCount(parseInt(e.target.value))}
          placeholder="개수"
        />
        <button onClick={handleCreateDummyTeamMembers}>
          더미 팀 멤버 생성 ({dummyCount}개)
        </button>
      </div>

      <div>
        {loading ? (
          <p>로딩 중...</p>
        ) : teamMembers.length === 0 ? (
          <p>팀 멤버가 없습니다.</p>
        ) : (
          <table border="1">
            <thead>
              <tr>
                <th>ID</th>
                <th>팀장 여부</th>
                <th>이름</th>
                <th>팀 이름</th>
              </tr>
            </thead>
            <tbody>
              {teamMembers.map(teamMember => (
                <tr key={teamMember.id}>
                  <td>{teamMember.id}</td>
                  <td>{teamMember.isTeamLead ? 'Yes' : ''}</td>
                  <td>{teamMember.member.name}</td>
                  <td>{teamMember.team.teamName}</td>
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


export default TeamMemberPage;