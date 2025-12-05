import React from 'react';
import { Link } from 'react-router-dom';

const Navigation = () => {
  return (
    <nav>
      <div>
        <Link to="/">
          JPA 관리 시스템
        </Link>
        <ul>
          <li>
            <Link to="/">
              홈
            </Link>
          </li>
          <li>
            <Link to="/members">
              멤버 관리
            </Link>
          </li>
          <li>
            <Link to="/teams">
              팀 관리
            </Link>
          </li>
          <li>
            <Link to="/team-members">
              팀 멤버 관리
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;
