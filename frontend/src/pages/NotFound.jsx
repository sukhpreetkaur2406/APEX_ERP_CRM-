import React from 'react';
import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div style={{ padding: '60px 20px', textAlign: 'center' }}>
      <Result
        status="404"
        title="404"
        subTitle="Sorry, the page you requested does not exist."
        extra={
          <Button type="primary" onClick={() => navigate('/')} style={{ backgroundColor: '#4f46e5' }}>
            Back to Dashboard
          </Button>
        }
      />
    </div>
  );
}

