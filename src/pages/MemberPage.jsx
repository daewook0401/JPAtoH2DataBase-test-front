import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost/jpa-to-h2';

const MemberPage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [formData, setFormData] = useState({ username: '',
                                             email: '',
                                             password: '',
                                             name: '',
                                             phoneNumber: '',
                                             status: 'ACTIVE' });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({ name: '', email: '' });
  
  // 검색 관련 상태
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState({
    ACTIVE: true,
    INACTIVE: false,
    SUSPENDED: false,
    DELETED: false
  });
  
  const fetchMembers = (page = 0, keyword = '', statuses = selectedStatuses) => {
    setLoading(true);
    
    // 선택된 status 필터링
    const selectedStatusList = Object.keys(statuses)
      .filter(status => statuses[status])
      .join(',');
    
    axios
      .get(`${API_BASE_URL}/members/search`, {
        params: { 
          page, 
          size: 20,
          ...(keyword && { keyword }),
          ...(selectedStatusList && { status: selectedStatusList })
        }
      })
      .then((response) => {
        const pageData = response.data?.data;
        console.log('pageData:', pageData);
        const list = Array.isArray(pageData?.content) ? pageData.content : [];

        setMembers(list);
        setTotalPages(pageData?.totalPages ?? 0);
        setCurrentPage(page);
        setLoading(false);

      })
      .catch((error) => {
        console.error('멤버 조회 실패:', error);
        alert('멤버 조회에 실패했습니다.');
        setLoading(false);
      });
  };


  const handleCreateMember = (e) => {
    e.preventDefault();

    // 필수 필드 검증
    if (!formData.username.trim() || !formData.email.trim() || !formData.password.trim() || !formData.name.trim()) {
      alert('필수 필드를 모두 입력해주세요.');
      return;
    }

    axios
      .post(`${API_BASE_URL}/members`, formData)
      .then((response) => {
        console.log('멤버 생성 성공:', response.data);
        alert('멤버가 생성되었습니다.');
        setFormData({ username: '', email: '', password: '', name: '', phoneNumber: '', status: 'ACTIVE' });
        setShowForm(false);
        fetchMembers();
      })
      .catch((error) => {
        console.error('멤버 생성 실패:', error.response?.data || error.message);
        alert(`멤버 생성에 실패했습니다: ${error.response?.data?.message || error.message}`);
      });
  };

  const handleDeleteMember = (id) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      axios
        .delete(`${API_BASE_URL}/members/${id}`)
        .then(() => {
          alert('멤버가 삭제되었습니다.');
          fetchMembers();
        })
        .catch((error) => {
          console.error('멤버 삭제 실패:', error);
          alert('멤버 삭제에 실패했습니다.');
        });
    }
  };

  const handleUpdateMember = (id, updatedData) => {
    axios
      .put(`${API_BASE_URL}/members/${id}`, updatedData)
      .then(() => {
        alert('멤버 정보가 업데이트되었습니다.');
        setEditingId(null);
        fetchMembers();
      })
      .catch((error) => {
        console.error('멤버 정보 업데이트 실패:', error);
        alert('멤버 정보 업데이트에 실패했습니다.');
      });
  };

  const startEditing = (member) => {
    setEditingId(member.id);
    setEditFormData({ name: member.name, email: member.email });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditFormData({ name: '', email: '' });
  };

  const saveEditing = (id) => {
    if (!editFormData.name.trim() || !editFormData.email.trim()) {
      alert('모든 필드를 입력해주세요.');
      return;
    }
    handleUpdateMember(id, editFormData);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleStatusChange = (status) => {
    setSelectedStatuses(prev => ({
      ...prev,
      [status]: !prev[status]
    }));
  };

  const handleSearch = () => {
    setCurrentPage(0);
    fetchMembers(0, searchKeyword, selectedStatuses);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      fetchMembers(newPage, searchKeyword, selectedStatuses);
    }
  };

  return (
    <div>
      <h1>멤버 관리</h1>

      <div>
        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? '취소' : '새 멤버 추가'}
        </button>
        <button onClick={() => fetchMembers()}>
          멤버 조회
        </button>
      </div>

      {/* 검색 영역 */}
      <div style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '20px', borderRadius: '5px' }}>
        <h3>검색</h3>
        
        <div>
          <label>검색어 (ID, 이름, 이메일, 사용자명, 휴대폰):</label>
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="검색어를 입력하세요"
            style={{ marginRight: '10px', padding: '5px', width: '300px' }}
          />
          <button onClick={handleSearch}>검색</button>
        </div>

        <div style={{ marginTop: '10px' }}>
          <label>상태:</label>
          {Object.keys(selectedStatuses).map(status => (
            <label key={status} style={{ marginRight: '15px' }}>
              <input
                type="checkbox"
                checked={selectedStatuses[status]}
                onChange={() => handleStatusChange(status)}
              />
              {status}
            </label>
          ))}
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleCreateMember}>
          
          <div>
            <label htmlFor="username">사용자 아이디:</label>
            <input
              id="username"
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="사용자 아이디를 입력하세요"
            />
          </div>
          <div>
            <label htmlFor="password">비밀번호:</label>
            <input
              id="password"
              type="text"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="비밀번호를 입력하세요"
            />
          </div>
          <div>
            <label htmlFor="email">이메일:</label>
            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="이메일을 입력하세요"
            />
          </div>
          <div>
            <label htmlFor="name">이름:</label>
            <input
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="이름을 입력하세요"
            />
          </div>
          <div>
            <label htmlFor="phoneNumber">휴대폰 번호:</label>
            <input
              id="phoneNumber"
              type="text"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              placeholder="휴대폰 번호를 입력하세요"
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
                <th>사용자명</th>
                <th>이름</th>
                <th>이메일</th>
                <th>휴대폰</th>
                <th>상태</th>
                <th>액션</th>
              </tr>
            </thead>
            <tbody>
              {members.map(member => (
                <tr key={member.id}>
                  <td>{member.id}</td>
                  <td>{member.username}</td>
                  {editingId === member.id ? (
                    <>
                      <td>
                        <input
                          type="text"
                          value={editFormData.name}
                          onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                        />
                      </td>
                      <td>
                        <input
                          type="email"
                          value={editFormData.email}
                          onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                        />
                      </td>
                      <td>-</td>
                      <td>{member.status}</td>
                      <td>
                        <button onClick={() => saveEditing(member.id)}>저장</button>
                        <button onClick={cancelEditing}>취소</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{member.name}</td>
                      <td>{member.email}</td>
                      <td>{member.phoneNumber}</td>
                      <td>{member.status}</td>
                      <td>
                        <button onClick={() => startEditing(member)}>수정</button>
                        <button onClick={() => handleDeleteMember(member.id)}>삭제</button>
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

export default MemberPage;
