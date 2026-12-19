import React from 'react';
import { Tag, Divider, Row, Col, Spin, Tooltip } from 'antd';
import { useMoney } from '../../context/AppContext';

export default function SummaryCard({ title, tagColor = 'blue', data = 0, prefix = 'This month', isLoading = false }) {
  const { moneyFormatter, money_format_settings } = useMoney();

  const getTagColor = () => {
    if (tagColor) return tagColor;
    if (title.toLowerCase().includes('unpaid')) return 'red';
    if (title.toLowerCase().includes('paid')) return 'green';
    if (title.toLowerCase().includes('quote')) return 'cyan';
    return 'blue';
  };

  return (
    <Col
      className="gutter-row"
      xs={{ span: 24 }}
      sm={{ span: 12 }}
      md={{ span: 12 }}
      lg={{ span: 6 }}
    >
      <div
        className="whiteBox shadow"
        style={{ color: '#595959', fontSize: 13, minHeight: '106px', height: '100%' }}
      >
        <div className="pad15 strong" style={{ textAlign: 'center', justifyContent: 'center', padding: '14px 15px 10px' }}>
          <h3
            style={{
              color: '#1e1b4b',
              fontSize: '16px',
              margin: '0',
              fontWeight: 700,
              textTransform: 'capitalize',
            }}
          >
            {title}
          </h3>
        </div>
        <Divider style={{ padding: 0, margin: 0 }} />
        <div className="pad15" style={{ padding: '12px 15px' }}>
          <Row gutter={[0, 0]} justify="space-between" align="middle" wrap={false}>
            <Col className="gutter-row" flex="85px" style={{ textAlign: 'left' }}>
              <div style={{ whiteSpace: 'nowrap', color: '#64748b', fontSize: '12px', fontWeight: 500 }}>
                {prefix}
              </div>
            </Col>
            <Divider
              style={{
                height: '24px',
                padding: '0',
                margin: '0 8px',
              }}
              type="vertical"
            />
            <Col
              className="gutter-row"
              flex="auto"
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {isLoading ? (
                <Spin size="small" />
              ) : (
                <Tooltip title={moneyFormatter({ amount: data, currency_code: money_format_settings?.currency_code })}>
                  <Tag
                    color={getTagColor()}
                    style={{
                      margin: '0 auto',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '13px',
                      padding: '2px 10px',
                      borderRadius: '6px',
                      maxWidth: '120px',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {moneyFormatter({
                      amount: data || 0,
                      currency_code: money_format_settings?.currency_code,
                    })}
                  </Tag>
                </Tooltip>
              )}
            </Col>
          </Row>
        </div>
      </div>
    </Col>
  );
}

