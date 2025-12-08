import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = 'http://localhost/jpa-to-h2';

const MainPage = () => {
  const [isInitializing, setIsInitializing] = useState(false);

  const handleInitializeData = () => {
    if (window.confirm('초기 테스트 데이터를 생성하시겠습니까?')) {
      setIsInitializing(true);
      axios
        .post(`${API_BASE_URL}/init`)
        .then((response) => {
          console.log(response);
          alert('초기 테스트 팀 데이터가 생성되었습니다.');
          setIsInitializing(false);
        })
        .catch((error) => {
          console.error('초기 테스트 데이터 생성 실패:', error);
          alert('초기 테스트 데이터 생성에 실패했습니다.');
          setIsInitializing(false);
        });
    }
  };

  return (
    <>
    <div>
      <div>
        <h2>시스템 관리</h2>
        <button 
          onClick={handleInitializeData}
          disabled={isInitializing}
        >
          {isInitializing ? '초기화 중...' : '초기 테스트 데이터 생성'}
        </button>
        <p>※ 이 버튼은 초기 테스트 데이터를 생성합니다.</p>
      </div>
    </div>
    </>
  );
};

export default MainPage;