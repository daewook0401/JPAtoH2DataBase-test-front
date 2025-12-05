import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost/jpa-to-h2';

type InitRequestOptions = {
  endpoint: string;
  confirmMessage: string;
  successMessage: string;
  errorMessage: string;
};

const MainPage: React.FC = () => {
  const [isInitializing, setIsInitializing] = useState<boolean>(false);

  const handleInitialize = async ({
    endpoint,
    confirmMessage,
    successMessage,
    errorMessage,
  }: InitRequestOptions): Promise<void> => {
    const confirmed: boolean = window.confirm(confirmMessage);
    if (!confirmed) return;

    setIsInitializing(true);

    try {
      await axios.post<void>(`${API_BASE_URL}${endpoint}`);
      alert(successMessage);
    } catch (error: unknown) {
      console.error(errorMessage, error);
      alert(errorMessage);
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div>
      <div>
        <h2>시스템 관리</h2>
        <button
          onClick={() =>
            handleInitialize({
              endpoint: '/init',
              confirmMessage: '테스트 데이터를 생성하시겠습니까?',
              successMessage: '테스트 팀 데이터가 생성되었습니다.',
              errorMessage: '테스트 팀 데이터 생성에 실패했습니다.',
            })
          }
          disabled={isInitializing}
        >
          {isInitializing ? '초기화 중...' : '팀 테스트 데이터 생성'}
        </button>
        <p>※ 이 버튼은 초기 테스트 팀 데이터를 생성합니다.</p>
      </div>

      <div>
        <h2>더미 데이터 생성</h2>
        <button
          onClick={() =>
            handleInitialize({
              endpoint: '/dummy-members/200',
              confirmMessage: '더미 데이터를 생성하시겠습니까?',
              successMessage: '더미 데이터가 생성되었습니다.',
              errorMessage: '더미 데이터 생성에 실패했습니다.',
            })
          }
          disabled={isInitializing}
        >
          {isInitializing ? '초기화 중...' : '더미 데이터 생성'}
        </button>
        <p>※ 이 버튼은 더미 회원 데이터를 생성합니다.</p>
      </div>

      <div>
        <h2>더미 팀 멤버 데이터 생성</h2>
        <button
          onClick={() =>
            handleInitialize({
              endpoint: '/dummy-team-members/200',
              confirmMessage: '더미 팀 멤버 데이터를 생성하시겠습니까?',
              successMessage: '더미 팀 멤버 데이터가 생성되었습니다.',
              errorMessage: '더미 팀 멤버 데이터 생성에 실패했습니다.',
            })
          }
          disabled={isInitializing}
        >
          {isInitializing ? '초기화 중...' : '더미 팀 멤버 데이터 생성'}
        </button>
        <p>※ 이 버튼은 더미 팀 멤버 데이터를 생성합니다.</p>
      </div>
    </div>
  );
};

export default MainPage;
